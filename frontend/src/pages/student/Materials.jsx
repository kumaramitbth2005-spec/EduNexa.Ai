import React, { useEffect, useState, useRef } from 'react';
import { materialService } from '../../services';
import EmptyState from '../../components/common/EmptyState';
import SkeletonCard from '../../components/common/SkeletonCard';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  FileText, Download, ExternalLink, Search, Eye, Layers, User,
  UploadCloud, X, Plus, Loader2, Sparkles, ZoomIn, ZoomOut,
  RefreshCw, BookOpen, HelpCircle, CheckCircle2, AlertTriangle, Send
} from 'lucide-react';
import toast from 'react-hot-toast';

const MATERIAL_TYPES = [
  { id: '', name: 'All Types' },
  { id: 'pdf', name: 'PDF Notes' },
  { id: 'question-paper', name: 'Previous Year Papers' },
  { id: 'lab-manual', name: 'Lab Manuals' },
  { id: 'practical', name: 'Practicals' },
];

const TYPE_LABELS = {
  pdf: 'PDF Notes',
  'question-paper': 'Previous Year Paper',
  'lab-manual': 'Lab Manual',
  practical: 'Practical',
};

const formatSize = (bytes = 0) => {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export default function Materials() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [semester, setSemester] = useState('');

  // Upload Modal State
  const [showUpload, setShowUpload] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadForm, setUploadForm] = useState({
    title: '',
    type: 'pdf',
    subjectName: '',
    courseName: '',
    semester: '',
    branch: '',
    description: '',
    tags: '',
  });
  const [uploadStage, setUploadStage] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);

  // Reader / Viewer / AI Modal State
  const [activeMaterial, setActiveMaterial] = useState(null);
  const [modalTab, setModalTab] = useState('pdf'); // 'pdf' | 'extracted' | 'ai'
  const [pdfZoom, setPdfZoom] = useState(100);
  const [pdfPage, setPdfPage] = useState(1);
  const [questionFilter, setQuestionFilter] = useState('');
  const [retryingId, setRetryingId] = useState(null);

  // AI Material Assistant State
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    fetchMaterials();
  }, [type, semester]);

  const fetchMaterials = async (overrideSearch) => {
    try {
      setLoading(true);
      const params = {};
      if (type) params.type = type;
      if (semester) params.semester = semester;
      const q = overrideSearch !== undefined ? overrideSearch : search;
      if (q && q.trim()) params.search = q.trim();

      const res = await materialService.getMaterials(params);
      setMaterials(res.data.materials || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load study materials');
    } finally {
      setLoading(false);
    }
  };

  const handleFilePick = (file) => {
    if (!file) return;
    setUploadError('');
    const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    const allowedExts = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.jpg', '.jpeg', '.png'];
    if (!allowedExts.includes(ext)) {
      const msg = 'Unsupported file format. Please upload PDF, DOC, DOCX, PPT, PPTX, JPG, or PNG.';
      setUploadError(msg);
      toast.error(msg);
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      const msg = 'File size exceeds 25 MB limit.';
      setUploadError(msg);
      toast.error(msg);
      return;
    }
    setSelectedFile(file);
    if (!uploadForm.title.trim()) {
      setUploadForm((prev) => ({
        ...prev,
        title: file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '),
      }));
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setUploadError('Please select a PDF or document file to upload.');
      return;
    }
    if (!uploadForm.title.trim()) {
      setUploadError('Please enter a material title.');
      return;
    }

    const fd = new FormData();
    fd.append('file', selectedFile);
    Object.entries(uploadForm).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) fd.append(k, v);
    });

    try {
      setUploading(true);
      setUploadError('');
      setUploadProgress(0);
      setUploadStage('Uploading PDF...');

      const res = await materialService.uploadMaterial(fd, (evt) => {
        if (evt.total) {
          const pct = Math.round((evt.loaded * 100) / evt.total);
          setUploadProgress(pct);
          if (pct >= 100) setUploadStage('Extracting PDF content & questions...');
        }
      });

      const created = res.data.material;
      const summary = res.data.extractionSummary;
      setMaterials((prev) => [created, ...prev]);

      if (summary?.processingStatus === 'failed') {
        toast.success('PDF uploaded! Text extraction could not read scanned pages.');
      } else {
        toast.success(
          `Uploaded! Extracted ${summary?.questionsCount || 0} questions across ${summary?.pageCount || 1} page(s).`
        );
      }

      setShowUpload(false);
      setSelectedFile(null);
      setUploadForm({
        title: '',
        type: 'pdf',
        subjectName: '',
        courseName: '',
        semester: '',
        branch: '',
        description: '',
        tags: '',
      });
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to upload study material.';
      setUploadError(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
      setUploadStage('');
      setUploadProgress(0);
    }
  };

  const handleDownload = async (material) => {
    try {
      toast.loading('Preparing download...', { id: 'mat-dl' });
      const res = await materialService.downloadMaterial(material._id);
      const blob = new Blob([res.data], { type: material.mimeType || 'application/pdf' });
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = material.fileName || `${material.title || 'study-material'}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
      toast.success('Download started!', { id: 'mat-dl' });
    } catch {
      toast.dismiss('mat-dl');
      window.open(material.fileUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const openMaterialModal = async (mat, initialTab = 'pdf') => {
    setActiveMaterial(mat);
    setModalTab(initialTab);
    setPdfZoom(100);
    setPdfPage(1);
    setQuestionFilter('');
    setAiResponse('');
    setAiPrompt('');
    try {
      const res = await materialService.getMaterial(mat._id);
      if (res.data?.material) setActiveMaterial(res.data.material);
    } catch {}
  };

  const handleRetryExtraction = async (matId) => {
    try {
      setRetryingId(matId);
      const res = await materialService.retryExtraction(matId);
      const updated = res.data.material;
      setMaterials((prev) => prev.map((m) => (m._id === matId ? updated : m)));
      if (activeMaterial?._id === matId) setActiveMaterial(updated);
      toast.success(
        updated.processingStatus === 'completed'
          ? `Extracted ${updated.extractedQuestions?.length || 0} questions!`
          : updated.processingError || 'Extraction retry finished.'
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Retry extraction failed');
    } finally {
      setRetryingId(null);
    }
  };

  const runMaterialAI = async (action, customPrompt = '', questionText = '') => {
    if (!activeMaterial) return;
    try {
      setAiLoading(true);
      const res = await materialService.askMaterialAI(activeMaterial._id, {
        action,
        prompt: customPrompt,
        questionText,
      });
      setAiResponse(res.data.response || '');
    } catch (err) {
      toast.error(err.response?.data?.message || 'AI request failed');
    } finally {
      setAiLoading(false);
    }
  };

  const filteredQuestions = (activeMaterial?.extractedQuestions || []).filter((q) => {
    if (!questionFilter.trim()) return true;
    const term = questionFilter.toLowerCase();
    return (
      (q.text || '').toLowerCase().includes(term) ||
      String(q.number || '').toLowerCase().includes(term) ||
      (q.section || '').toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Study Materials & Notes</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Upload, extract questions from, view, download, and study PDFs with AI assistance
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowUpload((v) => !v)}
          className="btn-primary text-xs sm:text-sm px-4 py-2.5 flex items-center gap-2 self-start sm:self-auto shadow-md shadow-primary-500/20"
        >
          <Plus className="w-4 h-4" />
          Upload Study PDF
        </button>
      </div>

      {/* Upload PDF Form Panel */}
      {showUpload && (
        <form onSubmit={handleUploadSubmit} className="card p-4 sm:p-6 space-y-4 border-2 border-primary-500/20 animate-fade-in">
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3">
            <h2 className="font-bold text-base text-gray-900 dark:text-white flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-primary-600" />
              Upload Study Material PDF
            </h2>
            <button
              type="button"
              onClick={() => setShowUpload(false)}
              className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* File Dropzone */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFilePick(e.dataTransfer.files?.[0]);
            }}
            className="rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-800/30 p-5 text-center"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png"
              onChange={(e) => handleFilePick(e.target.files?.[0])}
              className="hidden"
            />
            <UploadCloud className="w-8 h-8 mx-auto text-primary-500 mb-2" />
            {selectedFile ? (
              <div className="space-y-1">
                <p className="text-sm font-semibold text-gray-900 dark:text-white break-all">{selectedFile.name}</p>
                <p className="text-xs text-gray-500">{formatSize(selectedFile.size)}</p>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs text-primary-600 font-semibold underline"
                >
                  Change File
                </button>
              </div>
            ) : (
              <div>
                <p className="text-sm text-gray-700 dark:text-gray-200 font-medium">
                  Drag & drop your PDF here, or{' '}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-primary-600 font-semibold underline"
                  >
                    Browse Files
                  </button>
                </p>
                <p className="text-[11px] text-gray-400 mt-1">
                  Supports PDF (auto-extracts text & all questions), DOC, DOCX, PPT, PPTX, JPG, PNG • Max 25MB
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <label className="label">Material Title *</label>
              <input
                type="text"
                value={uploadForm.title}
                onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                placeholder="e.g. Operating Systems 2025 Question Bank"
                className="input text-sm"
                required
              />
            </div>

            <div>
              <label className="label">Category</label>
              <select
                value={uploadForm.type}
                onChange={(e) => setUploadForm({ ...uploadForm, type: e.target.value })}
                className="input text-sm"
              >
                <option value="pdf">PDF Notes</option>
                <option value="question-paper">Previous Year Papers</option>
                <option value="lab-manual">Lab Manuals</option>
                <option value="practical">Practicals</option>
              </select>
            </div>

            <div>
              <label className="label">Semester</label>
              <select
                value={uploadForm.semester}
                onChange={(e) => setUploadForm({ ...uploadForm, semester: e.target.value })}
                className="input text-sm"
              >
                <option value="">Select Semester</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Subject</label>
              <input
                type="text"
                value={uploadForm.subjectName}
                onChange={(e) => setUploadForm({ ...uploadForm, subjectName: e.target.value })}
                placeholder="e.g. Operating Systems"
                className="input text-sm"
              />
            </div>

            <div>
              <label className="label">Course</label>
              <input
                type="text"
                value={uploadForm.courseName}
                onChange={(e) => setUploadForm({ ...uploadForm, courseName: e.target.value })}
                placeholder="e.g. B.Tech CSE"
                className="input text-sm"
              />
            </div>

            <div>
              <label className="label">Branch</label>
              <input
                type="text"
                value={uploadForm.branch}
                onChange={(e) => setUploadForm({ ...uploadForm, branch: e.target.value })}
                placeholder="e.g. Computer Science"
                className="input text-sm"
              />
            </div>

            <div>
              <label className="label">Tags (comma-separated)</label>
              <input
                type="text"
                value={uploadForm.tags}
                onChange={(e) => setUploadForm({ ...uploadForm, tags: e.target.value })}
                placeholder="deadlock, cpu, pyq"
                className="input text-sm"
              />
            </div>
          </div>

          <div>
            <label className="label">Description</label>
            <textarea
              rows={2}
              value={uploadForm.description}
              onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
              placeholder="Brief summary of topics or exam paper covered..."
              className="input text-sm"
            />
          </div>

          {uploading && (
            <div className="p-3 rounded-lg bg-primary-50 dark:bg-primary-950/30 border border-primary-200 dark:border-primary-800 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-primary-700 dark:text-primary-300">
                <span className="flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  {uploadStage || 'Processing...'}
                </span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full h-1.5 bg-primary-100 dark:bg-primary-900 rounded-full overflow-hidden">
                <div className="h-full bg-primary-600 transition-all" style={{ width: `${uploadProgress}%` }} />
              </div>
            </div>
          )}

          {uploadError && (
            <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2">
              {uploadError}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setShowUpload(false)} className="btn-secondary text-xs px-4 py-2">
              Cancel
            </button>
            <button type="submit" disabled={uploading} className="btn-primary text-xs px-5 py-2 flex items-center gap-1.5">
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
              {uploading ? 'Uploading & Extracting...' : 'Upload & Extract Content'}
            </button>
          </div>
        </form>
      )}

      {/* Filter and Search Bar */}
      <div className="card p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                fetchMaterials(e.target.value);
              }}
              onKeyDown={(e) => e.key === 'Enter' && fetchMaterials()}
              placeholder="Search by title, subject, topic, or extracted question..."
              className="input pl-9 pr-9 text-sm"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  fetchMaterials('');
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div>
            <select value={type} onChange={(e) => setType(e.target.value)} className="input text-sm">
              {MATERIAL_TYPES.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>

          <div>
            <select value={semester} onChange={(e) => setSemester(e.target.value)} className="input text-sm">
              <option value="">All Semesters</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <option key={sem} value={sem}>Semester {sem}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Materials Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <SkeletonCard count={6} />
        </div>
      ) : materials.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {materials.map((mat) => (
            <div key={mat._id} className="card p-5 flex flex-col justify-between hover:shadow-md transition-shadow min-w-0">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="p-3 rounded-xl bg-primary-50 dark:bg-primary-950/50 text-primary-600 border border-primary-100 dark:border-primary-900/50">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                      {TYPE_LABELS[mat.type] || mat.type}
                    </span>
                    {mat.processingStatus === 'failed' && (
                      <span className="text-[10px] font-semibold text-amber-600 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Extraction Needs Retry
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white text-base line-clamp-2">
                    {mat.title}
                  </h3>
                  {(mat.subjectName || mat.branch) && (
                    <p className="text-[11px] font-semibold text-primary-600 dark:text-primary-400 mt-0.5">
                      {[mat.subjectName, mat.branch].filter(Boolean).join(' • ')}
                    </p>
                  )}
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                    {mat.description || 'Verified academic resource uploaded for curriculum support.'}
                  </p>
                </div>

                {/* Extraction & File Badges */}
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {mat.pageCount > 0 && (
                    <span className="px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-semibold">
                      {mat.pageCount} Page{mat.pageCount > 1 ? 's' : ''}
                    </span>
                  )}
                  {mat.extractedQuestions?.length > 0 && (
                    <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 font-semibold">
                      {mat.extractedQuestions.length} Questions Extracted
                    </span>
                  )}
                  {mat.fileSize > 0 && (
                    <span className="px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500 font-medium">
                      {formatSize(mat.fileSize)}
                    </span>
                  )}
                </div>

                <div className="pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs text-gray-400 gap-2">
                  <div className="flex items-center gap-1.5 truncate">
                    <User className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{mat.uploadedBy?.name || 'Faculty'}</span>
                  </div>
                  {mat.semester && (
                    <span className="flex items-center gap-1 flex-shrink-0">
                      <Layers className="w-3.5 h-3.5" /> Sem {mat.semester}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => openMaterialModal(mat, 'pdf')}
                  className="btn-primary flex-1 text-xs py-2 px-3 flex items-center justify-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  View PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(mat)}
                  className="btn-secondary text-xs py-2 px-3 flex items-center justify-center gap-1.5"
                  title="Download original PDF"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </button>
                {(mat.extractedText || mat.extractedQuestions?.length > 0) && (
                  <button
                    type="button"
                    onClick={() => openMaterialModal(mat, 'extracted')}
                    className="btn-secondary w-full text-xs py-1.5 px-3 flex items-center justify-center gap-1.5 text-primary-600 dark:text-primary-400"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Read Extracted Questions & AI Study
                  </button>
                )}
                {mat.processingStatus === 'failed' && (
                  <button
                    type="button"
                    disabled={retryingId === mat._id}
                    onClick={() => handleRetryExtraction(mat._id)}
                    className="btn-secondary w-full text-xs py-1.5 px-3 flex items-center justify-center gap-1.5 text-amber-600"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${retryingId === mat._id ? 'animate-spin' : ''}`} />
                    Retry Extraction
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FileText}
          title="No study materials found"
          description="Try another search keyword, semester, or upload a new Study PDF."
          actionLabel="Upload Study PDF"
          onAction={() => setShowUpload(true)}
        />
      )}

      {/* ── Interactive Material Reader, PDF Viewer & AI Study Modal ── */}
      {activeMaterial && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
          onClick={() => setActiveMaterial(null)}
        >
          <div
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 w-full max-w-5xl h-[92dvh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-3 sm:p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-bold text-sm sm:text-base text-gray-900 dark:text-white truncate">
                  {activeMaterial.title}
                </h3>
                <p className="text-[11px] text-gray-500 truncate">
                  {activeMaterial.fileName} • {activeMaterial.pageCount || 1} page(s) • {activeMaterial.extractedQuestions?.length || 0} extracted questions
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => handleDownload(activeMaterial)}
                  className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMaterial(null)}
                  className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Tabs */}
            <div className="px-3 sm:px-4 pt-2 border-b border-gray-200 dark:border-gray-800 flex items-center gap-2 overflow-x-auto no-scrollbar text-xs font-semibold">
              <button
                type="button"
                onClick={() => setModalTab('pdf')}
                className={`pb-2.5 px-3 border-b-2 whitespace-nowrap flex items-center gap-1.5 ${
                  modalTab === 'pdf' ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                View PDF
              </button>
              <button
                type="button"
                onClick={() => setModalTab('extracted')}
                className={`pb-2.5 px-3 border-b-2 whitespace-nowrap flex items-center gap-1.5 ${
                  modalTab === 'extracted' ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Extracted Questions & Text ({activeMaterial.extractedQuestions?.length || 0})
              </button>
              <button
                type="button"
                onClick={() => setModalTab('ai')}
                className={`pb-2.5 px-3 border-b-2 whitespace-nowrap flex items-center gap-1.5 ${
                  modalTab === 'ai' ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                AI Study Assistant
              </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-3 sm:p-4 bg-gray-50 dark:bg-gray-950">
              {modalTab === 'pdf' && (
                <div className="h-full flex flex-col gap-3">
                  {/* PDF Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-gray-900 p-2.5 rounded-xl border border-gray-200 dark:border-gray-800 text-xs">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPdfZoom((z) => Math.max(50, z - 25))}
                        className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                        title="Zoom Out"
                      >
                        <ZoomOut className="w-4 h-4" />
                      </button>
                      <span className="font-semibold min-w-[44px] text-center">{pdfZoom}%</span>
                      <button
                        type="button"
                        onClick={() => setPdfZoom((z) => Math.min(200, z + 25))}
                        className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                        title="Zoom In"
                      >
                        <ZoomIn className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="text-gray-500">Page:</label>
                      <input
                        type="number"
                        min={1}
                        max={activeMaterial.pageCount || 999}
                        value={pdfPage}
                        onChange={(e) => setPdfPage(Math.max(1, Number(e.target.value) || 1))}
                        className="w-14 px-2 py-1 rounded border border-gray-200 dark:border-gray-700 bg-transparent text-center"
                      />
                      <span className="text-gray-400">/ {activeMaterial.pageCount || 1}</span>
                    </div>

                    <a
                      href={activeMaterial.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open Fullscreen
                    </a>
                  </div>

                  {/* PDF Embed */}
                  <div className="flex-1 min-h-[380px] rounded-xl overflow-auto border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
                    <iframe
                      key={`${activeMaterial._id}-${pdfPage}-${pdfZoom}`}
                      src={`${activeMaterial.fileUrl}#page=${pdfPage}&zoom=${pdfZoom}`}
                      title={activeMaterial.title}
                      className="w-full h-full min-h-[420px]"
                    />
                  </div>
                </div>
              )}

              {modalTab === 'extracted' && (
                <div className="space-y-5 max-w-4xl mx-auto">
                  {activeMaterial.processingStatus === 'failed' && (
                    <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-amber-800 dark:text-amber-300">
                        {activeMaterial.processingError || 'Extraction failed for this PDF.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleRetryExtraction(activeMaterial._id)}
                        disabled={retryingId === activeMaterial._id}
                        className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1.5"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${retryingId === activeMaterial._id ? 'animate-spin' : ''}`} />
                        Retry Extraction
                      </button>
                    </div>
                  )}

                  {/* Extracted Questions */}
                  <div className="card p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
                        <HelpCircle className="w-4 h-4 text-primary-600" />
                        Extracted Questions ({filteredQuestions.length})
                      </h4>
                      <input
                        type="text"
                        value={questionFilter}
                        onChange={(e) => setQuestionFilter(e.target.value)}
                        placeholder="Filter extracted questions..."
                        className="input text-xs py-1.5 w-full sm:w-64"
                      />
                    </div>

                    {filteredQuestions.length > 0 ? (
                      <div className="space-y-2.5">
                        {filteredQuestions.map((q, idx) => (
                          <div key={idx} className="p-3 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-800/40 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs sm:text-sm text-gray-800 dark:text-gray-200 leading-relaxed">
                                <span className="font-bold text-primary-600 mr-1.5">Q{q.number || idx + 1}.</span>
                                {q.text}
                              </p>
                              <button
                                type="button"
                                onClick={() => {
                                  setModalTab('ai');
                                  runMaterialAI('explain', '', q.text);
                                }}
                                className="btn-secondary text-[11px] px-2.5 py-1 flex items-center gap-1 flex-shrink-0"
                              >
                                <Sparkles className="w-3 h-3 text-primary-600" />
                                Explain
                              </button>
                            </div>
                            {q.options?.length > 0 && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-4 text-xs text-gray-600 dark:text-gray-400">
                                {q.options.map((opt, oi) => (
                                  <div key={oi}>{opt}</div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-500">No numbered questions matched in this document.</p>
                    )}
                  </div>

                  {/* Full Extracted Text */}
                  {activeMaterial.extractedText && (
                    <div className="card p-4 space-y-2">
                      <h4 className="font-bold text-sm text-gray-900 dark:text-white">Full Extracted Text</h4>
                      <pre className="whitespace-pre-wrap text-xs text-gray-700 dark:text-gray-300 font-sans leading-relaxed max-h-96 overflow-y-auto p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                        {activeMaterial.extractedText}
                      </pre>
                    </div>
                  )}
                </div>
              )}

              {modalTab === 'ai' && (
                <div className="space-y-4 max-w-4xl mx-auto">
                  <div className="card p-4 space-y-3">
                    <h4 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-primary-600" />
                      AI Actions Grounded in This PDF
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={aiLoading}
                        onClick={() => runMaterialAI('summarize')}
                        className="btn-secondary text-xs px-3 py-1.5"
                      >
                        Summarize Topics
                      </button>
                      <button
                        type="button"
                        disabled={aiLoading}
                        onClick={() => runMaterialAI('notes')}
                        className="btn-secondary text-xs px-3 py-1.5"
                      >
                        Generate Study Notes
                      </button>
                      <button
                        type="button"
                        disabled={aiLoading}
                        onClick={() => runMaterialAI('mcqs')}
                        className="btn-secondary text-xs px-3 py-1.5"
                      >
                        Generate Practice MCQs
                      </button>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (aiPrompt.trim()) runMaterialAI('ask', aiPrompt.trim());
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        placeholder="Ask a question about this uploaded PDF..."
                        className="input text-xs sm:text-sm flex-1 min-w-0"
                      />
                      <button
                        type="submit"
                        disabled={aiLoading || !aiPrompt.trim()}
                        className="btn-primary text-xs px-4 py-2 flex items-center gap-1.5 flex-shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Ask AI
                      </button>
                    </form>
                  </div>

                  {aiLoading && (
                    <div className="card p-8 text-center">
                      <Loader2 className="w-6 h-6 animate-spin text-primary-600 mx-auto mb-2" />
                      <p className="text-xs text-gray-500">Analyzing uploaded study material...</p>
                    </div>
                  )}

                  {!aiLoading && aiResponse && (
                    <div className="card p-4 sm:p-6 prose dark:prose-invert max-w-none text-sm overflow-x-auto">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{aiResponse}</ReactMarkdown>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
