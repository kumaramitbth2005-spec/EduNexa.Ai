/**
 * documentController.js
 * Handles handwritten notes / document upload, text extraction, and analysis report generation.
 * Uses Groq AI for text/syllabus analysis and pdf-parse for PDF text extraction.
 */

const fs = require('fs');
const path = require('path');
const Document = require('../models/Document');
const AnalysisReport = require('../models/AnalysisReport');
const Syllabus = require('../models/Syllabus');
const { isAIConfigured, generateText, parseAIJson } = require('../services/aiService');

// ── Helpers ────────────────────────────────────────────────────────────────────

/**
 * Image OCR fallback when vision API is not configured
 */
const ocrImage = async () => {
  return {
    text: '',
    confidence: 'failed',
    notes: 'Image OCR requires a vision model. Please upload a PDF document for text extraction and AI analysis.',
  };
};

/**
 * Extract text from PDF using pdf-parse.
 */
const extractPdfText = async (fileBuffer) => {
  try {
    // Lazy require to avoid issues if not installed
    const pdfParse = require('pdf-parse');
    const data = await pdfParse(fileBuffer);
    return {
      text: data.text,
      pageCount: data.numpages,
      confidence: 'high',
      notes: '',
    };
  } catch (err) {
    return { text: '', pageCount: 1, confidence: 'failed', notes: err.message };
  }
};

// ── Controllers ────────────────────────────────────────────────────────────────

/**
 * POST /api/documents/upload
 * Upload an image or PDF document. Runs OCR immediately.
 * Expects multipart/form-data with field "document".
 */
exports.uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded.' });
    }

    const { originalname, mimetype, size, path: tempPath, buffer } = req.file;
    const { title, subjectName } = req.body;

    // Validate type
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (!allowed.includes(mimetype)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid file type. Allowed: JPG, JPEG, PNG, PDF.',
      });
    }

    // Validate size (10 MB)
    if (size > 10 * 1024 * 1024) {
      return res.status(400).json({ success: false, message: 'File too large. Max 10 MB.' });
    }

    // Check AI availability
    if (!isAIConfigured()) {
      return res.status(503).json({
        success: false,
        message: 'AI service not configured. Please add GROQ_API_KEY to enable document analysis.',
        code: 'AI_NOT_CONFIGURED',
      });
    }

    // Read file buffer
    let fileBuffer;
    if (buffer) {
      fileBuffer = buffer;
    } else if (tempPath && fs.existsSync(tempPath)) {
      fileBuffer = fs.readFileSync(tempPath);
    } else {
      return res.status(400).json({ success: false, message: 'Could not read uploaded file.' });
    }

    // Upload to Cloudinary if configured, else save locally so fileUrl is ALWAYS valid
    const {
      cloudinary,
      isCloudinaryConfigured,
      saveMaterialBufferToDisk,
    } = require('../config/cloudinary');
    let fileUrl = '';
    let cloudinaryPublicId = '';
    if (isCloudinaryConfigured && cloudinary) {
      try {
        const uploadResult = await new Promise((resolve, reject) => {
          const uploadStream = cloudinary.uploader.upload_stream(
            {
              folder: `edunexa/documents/${req.user.id}`,
              resource_type: mimetype === 'application/pdf' ? 'raw' : 'auto',
              use_filename: true,
            },
            (error, result) => {
              if (error) reject(error);
              else resolve(result);
            }
          );
          uploadStream.end(fileBuffer);
        });
        fileUrl = uploadResult.secure_url || uploadResult.url || '';
        cloudinaryPublicId = uploadResult.public_id || '';
      } catch (e) {
        console.warn('Cloudinary upload failed, storing locally:', e.message);
      }
    }

    if (!fileUrl) {
      const savedName = saveMaterialBufferToDisk(fileBuffer, originalname, req.user.id);
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      fileUrl = `${baseUrl}/uploads/materials/${savedName}`;
    }

    // Create pending document record with guaranteed valid fileUrl
    const doc = await Document.create({
      user: req.user.id,
      title: title || originalname,
      fileUrl,
      publicId: cloudinaryPublicId,
      mimeType: mimetype,
      fileSize: size,
      subjectName: subjectName || '',
      processingStatus: 'processing',
    });

    // Run OCR / Text extraction
    let ocrResult = { text: '', confidence: 'not_applicable', notes: '', pageCount: 1 };
    if (mimetype === 'application/pdf') {
      ocrResult = await extractPdfText(fileBuffer);
    } else {
      ocrResult = await ocrImage(fileBuffer, mimetype);
    }

    // Detect subject/topics using Groq AI if OCR succeeded
    let detectedSubject = '';
    let detectedTopics = [];
    if (ocrResult.text && ocrResult.confidence !== 'failed' && isAIConfigured()) {
      try {
        const detectPrompt = `Based on the following extracted text from student notes, identify:
1. The most likely academic subject (e.g., "Data Structures", "Physics", "Mathematics")
2. Up to 8 specific topics covered

Return ONLY valid JSON (no markdown):
{"subject": "Subject Name", "topics": ["topic1", "topic2", ...]}

Text:
${ocrResult.text.slice(0, 3000)}`;
        const detectResult = await generateText({ prompt: detectPrompt, maxTokens: 400, temperature: 0.2, timeoutMs: 15000 });
        const parsed = parseAIJson(detectResult.text);
        detectedSubject = parsed.subject || '';
        detectedTopics = Array.isArray(parsed.topics) ? parsed.topics : [];
      } catch (e) {
        console.warn('Topic detection failed:', e.message);
      }
    }

    // Update document record
    doc.fileUrl = cloudinaryUrl || tempPath || '';
    doc.publicId = cloudinaryPublicId;
    doc.ocrText = ocrResult.text;
    doc.ocrConfidence = ocrResult.confidence;
    doc.ocrNotes = ocrResult.notes || '';
    doc.pageCount = ocrResult.pageCount || 1;
    doc.processingStatus = ocrResult.confidence === 'failed' ? 'failed' : 'done';
    doc.processingError = ocrResult.confidence === 'failed' ? ocrResult.notes : '';
    doc.detectedSubject = detectedSubject;
    doc.detectedTopics = detectedTopics;
    await doc.save();

    res.status(201).json({
      success: true,
      message: 'Document uploaded and processed successfully.',
      document: {
        _id: doc._id,
        title: doc.title,
        mimeType: doc.mimeType,
        fileUrl: doc.fileUrl,
        processingStatus: doc.processingStatus,
        ocrConfidence: doc.ocrConfidence,
        ocrNotes: doc.ocrNotes,
        detectedSubject: doc.detectedSubject,
        detectedTopics: doc.detectedTopics,
        pageCount: doc.pageCount,
        createdAt: doc.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/documents
 * Get all documents for the logged-in user.
 */
exports.getDocuments = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const docs = await Document.find({ user: req.user.id })
      .select('-ocrText') // Don't send full OCR text in list
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Document.countDocuments({ user: req.user.id });
    res.status(200).json({ success: true, total, documents: docs });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/documents/:id
 * Get single document (including OCR text) — owner only.
 */
exports.getDocument = async (req, res, next) => {
  try {
    const doc = await Document.findOne({ _id: req.params.id, user: req.user.id });
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found.' });
    res.status(200).json({ success: true, document: doc });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/documents/:id
 */
exports.deleteDocument = async (req, res, next) => {
  try {
    const doc = await Document.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found.' });

    // Try to delete from Cloudinary
    if (doc.publicId && process.env.CLOUDINARY_API_KEY) {
      try {
        const cloudinary = require('../config/cloudinary');
        await cloudinary.uploader.destroy(doc.publicId, { resource_type: 'auto' });
      } catch (e) {
        console.warn('Cloudinary delete failed:', e.message);
      }
    }

    res.status(200).json({ success: true, message: 'Document deleted.' });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/documents/:id/analyze
 * Run full AI analysis of a document against a syllabus (optional).
 * Creates or updates an AnalysisReport.
 */
exports.analyzeDocument = async (req, res, next) => {
  try {
    const doc = await Document.findOne({ _id: req.params.id, user: req.user.id });
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found.' });

    if (!doc.ocrText || doc.processingStatus !== 'done') {
      return res.status(400).json({
        success: false,
        message: 'Document OCR is not complete yet. Please wait for processing to finish.',
      });
    }

    if (!isAIConfigured()) {
      return res.status(503).json({ success: false, message: 'AI service not configured. Please add GROQ_API_KEY.', code: 'AI_NOT_CONFIGURED' });
    }

    const { syllabusId } = req.body;

    // Fetch syllabus if provided
    let syllabus = null;
    if (syllabusId) {
      syllabus = await Syllabus.findById(syllabusId);
    }

    // Create/update report record
    let report = await AnalysisReport.findOne({ document: doc._id, user: req.user.id });
    if (!report) {
      report = new AnalysisReport({ document: doc._id, user: req.user.id });
    }
    report.reportStatus = 'generating';
    report.syllabus = syllabus?._id || null;
    report.syllabusName = syllabus ? `${syllabus.subject} — ${syllabus.degree} ${syllabus.branch} Sem ${syllabus.semester}` : '';
    report.hasSyllabus = !!syllabus;
    await report.save();

    let syllabusContext = '';
    if (syllabus && syllabus.topics?.length > 0) {
      const topicList = syllabus.topics.map((t) => `- ${t.name}${t.unit ? ` (${t.unit})` : ''}`).join('\n');
      syllabusContext = `\n\nOFFICIAL SYLLABUS TOPICS for ${syllabus.subject}:\n${topicList}`;
    }

    const prompt = `You are an expert educational content analyzer reviewing a student's handwritten notes.

IMPORTANT RELIABILITY RULES:
- Distinguish between unreadable OCR text and actual student errors. Never label uncertain OCR text as a confirmed conceptual error.
- Mark AI-detected issues as "possible issues requiring verification", not guaranteed facts.
- If OCR quality was low, note that analysis confidence is reduced.
- Do not invent or assume text that wasn't extracted.

EXTRACTED NOTES:
${doc.ocrText.slice(0, 8000)}

OCR Confidence: ${doc.ocrConfidence}
OCR Notes: ${doc.ocrNotes || 'None'}
${syllabusContext}

Please analyze and return ONLY valid JSON (no markdown code blocks):
{
  "executiveSummary": "2-3 sentence summary of what the notes cover",
  "ocrQualityNote": "Note about OCR quality and its impact on analysis reliability",
  "detectedSubject": "Primary subject detected",
  "detectedTopics": ["topic1", "topic2", ...],
  "topicCoverage": [
    {
      "topicName": "Topic Name",
      "unit": "Unit/Chapter",
      "status": "covered|partial|missing",
      "confidence": "high|medium|low",
      "evidenceSnippet": "Brief quote from notes or empty string",
      "note": "Any observation about coverage quality"
    }
  ],
  "possibleErrors": [
    {
      "description": "What seems potentially incorrect or incomplete",
      "severity": "low|medium|high",
      "pageOrSection": "approximate location",
      "aiConfidence": "possible|likely|uncertain",
      "requiresVerification": true
    }
  ],
  "recommendations": ["Specific recommendation 1", ...],
  "revisionTopics": ["Topic needing revision 1", ...],
  "practiceTopics": ["Topic needing practice questions 1", ...]
}

${!syllabus ? 'Note: No syllabus provided. Topic coverage comparison is not possible. Only analyze what is present in the notes.' : ''}`;

    const result = await generateText({ prompt, maxTokens: 3000, temperature: 0.3, timeoutMs: 30000 });
    const analysis = parseAIJson(result.text);

    // Update report
    report.topicCoverage = analysis.topicCoverage || [];
    report.coveredCount = report.topicCoverage.filter((t) => t.status === 'covered').length;
    report.partialCount = report.topicCoverage.filter((t) => t.status === 'partial').length;
    report.missingCount = report.topicCoverage.filter((t) => t.status === 'missing').length;
    const total = report.topicCoverage.length;
    report.coveragePercent = total > 0
      ? Math.round(((report.coveredCount + report.partialCount * 0.5) / total) * 100)
      : 0;
    report.possibleErrors = analysis.possibleErrors || [];
    report.recommendations = analysis.recommendations || [];
    report.revisionTopics = analysis.revisionTopics || [];
    report.practiceTopics = analysis.practiceTopics || [];
    report.executiveSummary = analysis.executiveSummary || '';
    report.ocrQualityNote = analysis.ocrQualityNote || '';
    report.reportStatus = 'complete';

    // Also update document with detected topics if empty
    if (!doc.detectedSubject && analysis.detectedSubject) {
      doc.detectedSubject = analysis.detectedSubject;
      doc.detectedTopics = analysis.detectedTopics || [];
      await doc.save();
    }

    await report.save();

    res.status(200).json({ success: true, report });
  } catch (error) {
    // Update report to failed if error
    try {
      await AnalysisReport.findOneAndUpdate(
        { document: req.params.id, user: req.user.id },
        { reportStatus: 'failed', reportError: error.message }
      );
    } catch (_) {}
    next(error);
  }
};

/**
 * GET /api/documents/:id/report
 * Get the analysis report for a document.
 */
exports.getReport = async (req, res, next) => {
  try {
    const doc = await Document.findOne({ _id: req.params.id, user: req.user.id });
    if (!doc) return res.status(404).json({ success: false, message: 'Document not found.' });

    const report = await AnalysisReport.findOne({ document: req.params.id, user: req.user.id });
    if (!report) return res.status(404).json({ success: false, message: 'No analysis report found. Please run analysis first.' });

    res.status(200).json({ success: true, report, document: doc });
  } catch (error) {
    next(error);
  }
};

