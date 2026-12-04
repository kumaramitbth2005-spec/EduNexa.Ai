const fs = require('fs');
const path = require('path');
const StudyMaterial = require('../models/StudyMaterial');
const {
  cloudinary,
  isCloudinaryConfigured,
  getCloudinaryStatus,
  uploadMaterialBufferToCloudinary,
  saveMaterialBufferToDisk,
} = require('../config/cloudinary');
const { computeFileHash, extractPdfStudyContent } = require('../services/pdfExtractionService');
const { isAIConfigured, generateText } = require('../services/aiService');

const escapeRegex = (str = '') => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @GET /api/materials
exports.getMaterials = async (req, res, next) => {
  try {
    const { course, type, semester, search, page = 1, limit = 50, sortBy = '-createdAt' } = req.query;
    const query = { isPublic: true, isApproved: true };
    if (course && course !== 'all') query.course = course;
    if (type && type !== 'all') query.type = type;
    if (semester && semester !== 'all') {
      const semNum = Number(semester);
      if (!Number.isNaN(semNum)) query.semester = semNum;
    }

    const rawSearch = typeof search === 'string' ? search.trim() : '';
    if (rawSearch && rawSearch.toLowerCase() !== 'null' && rawSearch.toLowerCase() !== 'undefined') {
      const tokens = rawSearch.split(/\s+/).filter(Boolean).slice(0, 6);
      if (tokens.length > 0) {
        query.$and = tokens.map((token) => {
          const rx = new RegExp(escapeRegex(token), 'i');
          return {
            $or: [
              { title: rx },
              { description: rx },
              { subjectName: rx },
              { courseName: rx },
              { branch: rx },
              { tags: rx },
              { fileName: rx },
              { extractedText: rx },
              { 'extractedQuestions.text': rx },
            ],
          };
        });
      }
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 50));

    const [materials, total] = await Promise.all([
      StudyMaterial.find(query)
        .populate('uploadedBy', 'name avatar')
        .populate('course', 'title')
        .sort(sortBy)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      StudyMaterial.countDocuments(query),
    ]);

    res.status(200).json({ success: true, total, materials: materials || [] });
  } catch (error) {
    next(error);
  }
};

// @GET /api/materials/:id
exports.getMaterial = async (req, res, next) => {
  try {
    const material = await StudyMaterial.findByIdAndUpdate(
      req.params.id,
      { $inc: { viewCount: 1 } },
      { new: true }
    )
      .populate('uploadedBy', 'name avatar')
      .populate('course', 'title');

    if (!material) return res.status(404).json({ success: false, message: 'Material not found.' });
    res.status(200).json({ success: true, material });
  } catch (error) {
    next(error);
  }
};

// @POST /api/materials
exports.uploadMaterial = async (req, res, next) => {
  try {
    if (!req.file && !req.body.fileUrl) {
      return res.status(400).json({ success: false, message: 'Please select a PDF or study material file to upload.' });
    }

    const cloudStatus = getCloudinaryStatus();
    if (cloudStatus.invalidCloudName) {
      console.warn(
        `[Material Upload] Invalid CLOUDINARY_CLOUD_NAME ("${cloudStatus.cloudName}"). Falling back to server disk storage.`
      );
    }

    let fileUrl = (req.body.fileUrl || '').trim();
    let publicId = '';
    let storageType = 'local';
    let fileHash = '';
    let extraction = {
      text: '',
      pageCount: 1,
      headings: [],
      questions: [],
      extractionMethod: 'none',
      processingStatus: 'completed',
      processingError: '',
    };

    if (req.file) {
      const buffer = req.file.buffer || (req.file.path && fs.existsSync(req.file.path) ? fs.readFileSync(req.file.path) : null);
      if (!buffer) {
        return res.status(400).json({ success: false, message: 'Uploaded file buffer could not be read.' });
      }

      fileHash = computeFileHash(buffer);
      const existingDup = await StudyMaterial.findOne({ fileHash, isApproved: true }).select('_id title');
      if (existingDup) {
        return res.status(409).json({
          success: false,
          message: `This file has already been uploaded as "${existingDup.title}".`,
          existingMaterialId: existingDup._id,
        });
      }

      if (isCloudinaryConfigured) {
        try {
          const result = await uploadMaterialBufferToCloudinary(buffer, req.file.originalname, req.file.mimetype);
          fileUrl = result.secure_url || result.url || '';
          publicId = result.public_id || '';
          storageType = 'cloudinary';
        } catch (cloudErr) {
          console.warn('[Material Upload] Cloudinary failed, falling back to local disk:', cloudErr.message);
        }
      }

      if (!fileUrl) {
        const savedFilename = saveMaterialBufferToDisk(buffer, req.file.originalname, req.user.id);
        const baseUrl = `${req.protocol}://${req.get('host')}`;
        fileUrl = `${baseUrl}/uploads/materials/${savedFilename}`;
        storageType = 'local';
      }

      const isPdf =
        req.file.mimetype === 'application/pdf' ||
        path.extname(req.file.originalname || '').toLowerCase() === '.pdf';

      if (isPdf) {
        try {
          extraction = await extractPdfStudyContent(buffer);
        } catch (extErr) {
          extraction = {
            text: '',
            pageCount: 1,
            headings: [],
            questions: [],
            extractionMethod: 'pdf-parse',
            processingStatus: 'failed',
            processingError: extErr.message || 'PDF text extraction failed.',
          };
        }
      }
    }

    if (!fileUrl) {
      return res.status(400).json({ success: false, message: 'Could not generate a valid fileUrl for the uploaded material.' });
    }

    const parsedTags = Array.isArray(req.body.tags)
      ? req.body.tags
      : typeof req.body.tags === 'string'
      ? req.body.tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];

    const materialData = {
      title: (req.body.title || req.file?.originalname || 'Untitled Material').trim(),
      description: req.body.description || '',
      course: req.body.course || undefined,
      courseName: req.body.courseName || '',
      subjectName: req.body.subjectName || '',
      branch: req.body.branch || '',
      type: req.body.type || 'pdf',
      semester: req.body.semester ? Number(req.body.semester) : undefined,
      tags: parsedTags,
      year: req.body.year ? Number(req.body.year) : undefined,
      examType: req.body.examType || undefined,
      uploadedBy: req.user.id,
      fileUrl,
      publicId,
      storageType,
      fileName: req.file ? req.file.originalname : req.body.fileName || 'material.pdf',
      fileSize: req.file ? req.file.size : Number(req.body.fileSize) || 0,
      mimeType: req.file ? req.file.mimetype : req.body.mimeType || 'application/pdf',
      fileHash,
      pageCount: extraction.pageCount,
      extractedText: extraction.text,
      headings: extraction.headings,
      extractedQuestions: extraction.questions,
      processingStatus: extraction.processingStatus,
      processingError: extraction.processingError,
      extractionMethod: extraction.extractionMethod,
    };

    const material = await StudyMaterial.create(materialData);
    await material.populate('uploadedBy', 'name avatar');

    res.status(201).json({
      success: true,
      material,
      extractionSummary: {
        pageCount: material.pageCount,
        questionsCount: material.extractedQuestions?.length || 0,
        headingsCount: material.headings?.length || 0,
        processingStatus: material.processingStatus,
        processingError: material.processingError,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @POST /api/materials/:id/retry-extraction
exports.retryExtraction = async (req, res, next) => {
  try {
    const material = await StudyMaterial.findById(req.params.id);
    if (!material) return res.status(404).json({ success: false, message: 'Material not found.' });

    let buffer = null;
    if (material.fileUrl && material.fileUrl.includes('/uploads/materials/')) {
      const filename = material.fileUrl.split('/uploads/materials/').pop().split('?')[0];
      const localPath = path.join(__dirname, '../uploads/materials', filename);
      if (fs.existsSync(localPath)) {
        buffer = fs.readFileSync(localPath);
      }
    }

    if (!buffer && material.fileUrl && /^https?:\/\//i.test(material.fileUrl)) {
      const resp = await fetch(material.fileUrl);
      if (!resp.ok) {
        return res.status(502).json({ success: false, message: 'Could not fetch original PDF for re-extraction.' });
      }
      buffer = Buffer.from(await resp.arrayBuffer());
    }

    if (!buffer) {
      return res.status(404).json({ success: false, message: 'Original PDF file not found.' });
    }

    const extraction = await extractPdfStudyContent(buffer);
    material.pageCount = extraction.pageCount;
    material.extractedText = extraction.text;
    material.headings = extraction.headings;
    material.extractedQuestions = extraction.questions;
    material.processingStatus = extraction.processingStatus;
    material.processingError = extraction.processingError;
    material.extractionMethod = extraction.extractionMethod;
    await material.save();

    res.status(200).json({ success: true, material });
  } catch (error) {
    next(error);
  }
};

// @GET /api/materials/:id/download
exports.downloadMaterial = async (req, res, next) => {
  try {
    const material = await StudyMaterial.findByIdAndUpdate(
      req.params.id,
      { $inc: { downloadCount: 1 } },
      { new: true }
    );
    if (!material) return res.status(404).json({ success: false, message: 'Material not found.' });

    const downloadName = material.fileName || `${material.title || 'study-material'}.pdf`;

    if (material.fileUrl && material.fileUrl.includes('/uploads/materials/')) {
      const filename = material.fileUrl.split('/uploads/materials/').pop().split('?')[0];
      const localPath = path.join(__dirname, '../uploads/materials', filename);
      if (fs.existsSync(localPath)) {
        return res.download(localPath, downloadName);
      }
    }

    if (material.fileUrl && /^https?:\/\//i.test(material.fileUrl)) {
      const resp = await fetch(material.fileUrl);
      if (resp.ok) {
        const buf = Buffer.from(await resp.arrayBuffer());
        res.setHeader('Content-Type', material.mimeType || 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(downloadName)}"`);
        return res.send(buf);
      }
    }

    res.status(404).json({ success: false, message: 'Original file not found.' });
  } catch (error) {
    next(error);
  }
};

// @POST /api/materials/:id/ai
exports.askMaterialAI = async (req, res, next) => {
  try {
    if (!isAIConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'AI service is not configured. Please verify GROQ_API_KEY.',
      });
    }

    const material = await StudyMaterial.findById(req.params.id);
    if (!material) return res.status(404).json({ success: false, message: 'Material not found.' });

    const { action = 'ask', prompt = '', questionText = '' } = req.body;
    const contextParts = [];
    if (material.extractedText) {
      contextParts.push(`EXTRACTED PDF CONTENT:\n${material.extractedText.slice(0, 12000)}`);
    }
    if (material.extractedQuestions?.length) {
      const qList = material.extractedQuestions
        .slice(0, 50)
        .map((q) => `Q${q.number}. ${q.text}`)
        .join('\n');
      contextParts.push(`EXTRACTED QUESTIONS:\n${qList}`);
    }

    const materialContext = contextParts.join('\n\n') || `Title: ${material.title}\nDescription: ${material.description}`;

    let userInstruction = '';
    if (action === 'mcqs') {
      userInstruction = 'Generate 5 high-quality MCQs with 4 options (A-D), the correct answer, and a brief explanation based strictly on this uploaded material.';
    } else if (action === 'notes') {
      userInstruction = 'Create well-structured, concise study notes with bullet points, key definitions, and important takeaways based strictly on this uploaded material.';
    } else if (action === 'summarize') {
      userInstruction = 'Provide a clear topic-wise summary of this uploaded study material.';
    } else if (action === 'explain') {
      userInstruction = `Explain this specific question from the uploaded material in simple, step-by-step detail with the final answer:\n"${questionText || prompt}"`;
    } else {
      userInstruction = prompt || 'Summarize the key concepts in this document.';
    }

    const aiRes = await generateText({
      systemPrompt:
        'You are EduNexa AI Study Assistant. Answer strictly grounded in the provided uploaded study material. If something is not in the material, state that clearly.',
      prompt: `Material: "${material.title}" (${material.subjectName || material.type})\n\n${materialContext}\n\nStudent Request:\n${userInstruction}`,
      maxTokens: 1400,
      temperature: 0.3,
      timeoutMs: 30000,
    });

    res.status(200).json({ success: true, response: aiRes.text });
  } catch (error) {
    next(error);
  }
};

// @PUT /api/materials/:id
exports.updateMaterial = async (req, res, next) => {
  try {
    const material = await StudyMaterial.findById(req.params.id);
    if (!material) return res.status(404).json({ success: false, message: 'Material not found.' });
    if (material.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }
    const updated = await StudyMaterial.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ success: true, material: updated });
  } catch (error) {
    next(error);
  }
};

// @DELETE /api/materials/:id
exports.deleteMaterial = async (req, res, next) => {
  try {
    const material = await StudyMaterial.findById(req.params.id);
    if (!material) return res.status(404).json({ success: false, message: 'Material not found.' });
    if (material.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    if (material.storageType === 'cloudinary' && material.publicId && cloudinary) {
      await cloudinary.uploader.destroy(material.publicId, { resource_type: 'raw' }).catch(() => {});
    } else if (material.fileUrl && material.fileUrl.includes('/uploads/materials/')) {
      const filename = material.fileUrl.split('/uploads/materials/').pop().split('?')[0];
      const localPath = path.join(__dirname, '../uploads/materials', filename);
      if (fs.existsSync(localPath)) fs.unlinkSync(localPath);
    }

    await StudyMaterial.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Material deleted.' });
  } catch (error) {
    next(error);
  }
};

// @POST /api/materials/:id/download
exports.trackDownload = async (req, res, next) => {
  try {
    await StudyMaterial.findByIdAndUpdate(req.params.id, { $inc: { downloadCount: 1 } });
    res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
};

