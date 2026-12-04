import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { communityService } from '../../services';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  MessageSquare, ArrowLeft, Send, Code, Eye, Edit3,
  Paperclip, UploadCloud, FileText, FileCode, Image as ImageIcon, X, Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';

const ALLOWED_EXTENSIONS = [
  '.jpg', '.jpeg', '.png', '.webp',
  '.pdf', '.doc', '.docx',
  '.txt',
  '.java', '.js', '.py', '.c', '.cpp', '.html', '.css', '.sql',
];
const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];
const CODE_EXTENSIONS = ['.java', '.js', '.py', '.c', '.cpp', '.html', '.css', '.sql'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_FILES = 5;

const formatFileSize = (bytes = 0) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const getExt = (name = '') => {
  const idx = name.lastIndexOf('.');
  return idx >= 0 ? name.slice(idx).toLowerCase() : '';
};

export default function CreatePost() {
  const navigate = useNavigate();
  const { id: editPostId } = useParams();
  const isEditMode = Boolean(editPostId);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: '',
    type: 'question',
    content: '',
    tags: '',
    codeSnippet: '',
    language: 'javascript',
  });
  const [attachments, setAttachments] = useState([]);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEditMode);

  useEffect(() => {
    if (!isEditMode) return;
    const loadPost = async () => {
      try {
        setInitialLoading(true);
        const res = await communityService.getPost(editPostId);
        const p = res.data.post;
        setFormData({
          title: p.title || '',
          type: p.type || 'question',
          content: p.content || '',
          tags: Array.isArray(p.tags) ? p.tags.join(', ') : '',
          codeSnippet: p.codeSnippet || '',
          language: p.language || 'javascript',
        });
        setAttachments(Array.isArray(p.attachments) ? p.attachments : []);
      } catch {
        toast.error('Failed to load post for editing');
        navigate('/community');
      } finally {
        setInitialLoading(false);
      }
    };
    loadPost();
  }, [editPostId, isEditMode, navigate]);

  const handleFilesSelected = async (fileList) => {
    const selected = Array.from(fileList || []);
    if (selected.length === 0) return;

    setUploadError('');

    if (attachments.length + selected.length > MAX_FILES) {
      const msg = `You can attach up to ${MAX_FILES} files per post.`;
      setUploadError(msg);
      toast.error(msg);
      return;
    }

    const validFiles = [];
    for (const file of selected) {
      const ext = getExt(file.name);
      if (!ALLOWED_EXTENSIONS.includes(ext)) {
        const msg = `"${file.name}" has an unsupported file type. Allowed: JPG, JPEG, PNG, WEBP, PDF, DOC, DOCX, TXT, JAVA, JS, PY, C, CPP, HTML, CSS, SQL.`;
        setUploadError(msg);
        toast.error(msg);
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        const msg = `"${file.name}" exceeds the 10MB file size limit.`;
        setUploadError(msg);
        toast.error(msg);
        return;
      }
      validFiles.push(file);
    }

    const body = new FormData();
    validFiles.forEach((file) => body.append('files', file));

    try {
      setUploadingFiles(true);
      setUploadProgress(0);
      const res = await communityService.uploadAttachments(body, (progressEvent) => {
        if (progressEvent.total) {
          setUploadProgress(Math.round((progressEvent.loaded * 100) / progressEvent.total));
        }
      });
      const uploaded = res.data?.attachments || [];
      setAttachments((prev) => [...prev, ...uploaded]);
      toast.success(`${uploaded.length} file${uploaded.length > 1 ? 's' : ''} attached!`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to upload attachment(s).';
      setUploadError(msg);
      toast.error(msg);
    } finally {
      setUploadingFiles(false);
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveAttachment = (indexToRemove) => {
    setAttachments((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error('Please fill in the title and content');
      return;
    }
    if (uploadingFiles) {
      toast.error('Please wait for file uploads to finish.');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        ...formData,
        tags: formData.tags
          ? formData.tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean)
          : [],
        attachments,
      };
      if (isEditMode) {
        await communityService.updatePost(editPostId, payload);
        toast.success('Post updated!');
        navigate(`/community/posts/${editPostId}`);
      } else {
        const res = await communityService.createPost(payload);
        toast.success('Post published to community!');
        navigate(`/community/posts/${res.data.post._id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'create'} discussion`);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="card p-12 text-center max-w-4xl">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto mb-2" />
        <p className="text-sm text-gray-500">Loading post editor...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl pb-12">
      <Link
        to={isEditMode ? `/community/posts/${editPostId}` : '/community'}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-primary-600 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        {isEditMode ? 'Back to Post' : 'Back to Community'}
      </Link>

      <div>
        <h1 className="page-title flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-primary-500" />
          {isEditMode ? 'Edit Discussion / Post' : 'Create New Discussion or Question'}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Share insights, request help with difficult algorithms, or upload reference resources
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card p-4 sm:p-6 space-y-5">
        <div>
          <label className="label">Title / Main Question</label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. How does garbage collection work in V8 engine vs Java JVM?"
            className="input text-sm"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Category</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="input text-sm"
            >
              <option value="question">Technical Question / Doubt</option>
              <option value="discussion">General Academic Discussion</option>
              <option value="resource">Study Resource / Notes Share</option>
              <option value="announcement">College / Club Announcement</option>
            </select>
          </div>

          <div>
            <label className="label">Tags (comma-separated)</label>
            <input
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              placeholder="algorithms, java, operating-systems, gate"
              className="input text-sm"
            />
          </div>
        </div>

        {/* Content with Markdown Preview Toggle */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="label !mb-0">Detailed Description (Markdown Supported)</label>
            <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-0.5 rounded-lg text-xs font-semibold">
              <button
                type="button"
                onClick={() => setPreviewMode(false)}
                className={`px-3 py-1 rounded-md transition-all flex items-center gap-1 ${
                  !previewMode ? 'bg-white dark:bg-gray-700 shadow-sm text-primary-600' : 'text-gray-400'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode(true)}
                className={`px-3 py-1 rounded-md transition-all flex items-center gap-1 ${
                  previewMode ? 'bg-white dark:bg-gray-700 shadow-sm text-primary-600' : 'text-gray-400'
                }`}
              >
                <Eye className="w-3.5 h-3.5" /> Preview
              </button>
            </div>
          </div>

          {!previewMode ? (
            <textarea
              rows={8}
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="Describe your question, provide context, what you have tried so far..."
              className="input text-sm font-sans"
              required
            />
          ) : (
            <div className="min-h-[200px] p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-850 prose dark:prose-invert max-w-none text-sm">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {formData.content || '*No content entered yet.*'}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {/* Attach Files Section */}
        <div className="pt-2 border-t border-gray-100 dark:border-gray-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="label !mb-0 flex items-center gap-1.5">
              <Paperclip className="w-4 h-4 text-primary-500" />
              Attach Files ({attachments.length}/{MAX_FILES})
            </label>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingFiles || attachments.length >= MAX_FILES}
              className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1.5"
            >
              <Paperclip className="w-3.5 h-3.5 text-primary-600" />
              Attach Files
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={ALLOWED_EXTENSIONS.join(',')}
            onChange={(e) => handleFilesSelected(e.target.files)}
            className="hidden"
          />

          {/* Drag-and-Drop & Browse Area */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFilesSelected(e.dataTransfer.files);
            }}
            className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
              isDragging
                ? 'border-primary-500 bg-primary-50/70 dark:bg-primary-950/40'
                : 'border-gray-300 dark:border-gray-700 bg-gray-50/60 dark:bg-gray-800/30 hover:border-primary-400'
            }`}
          >
            <UploadCloud className="w-8 h-8 mx-auto text-primary-500 mb-2" />
            <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
              Drag & drop files here, or{' '}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingFiles || attachments.length >= MAX_FILES}
                className="text-primary-600 dark:text-primary-400 font-semibold underline hover:text-primary-700"
              >
                Browse Files
              </button>
            </p>
            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
              Images (JPG, PNG, WEBP), Docs (PDF, DOC, DOCX, TXT), Code (JAVA, JS, PY, C, CPP, HTML, CSS, SQL) • Max 10MB each
            </p>
          </div>

          {/* Upload Progress */}
          {uploadingFiles && (
            <div className="p-3 rounded-lg bg-primary-50 dark:bg-primary-950/30 border border-primary-200 dark:border-primary-800 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-medium text-primary-700 dark:text-primary-300">
                <span className="flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Uploading attachment(s)...
                </span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full h-1.5 bg-primary-100 dark:bg-primary-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-600 transition-all duration-200"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {uploadError && (
            <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg px-3 py-2">
              {uploadError}
            </p>
          )}

          {/* Selected Attachments Preview */}
          {attachments.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {attachments.map((att, idx) => {
                const ext = getExt(att.originalName);
                const isImg = att.isImage || IMAGE_EXTENSIONS.includes(ext);
                const isCode = CODE_EXTENSIONS.includes(ext);
                return (
                  <div
                    key={`${att.url}-${idx}`}
                    className="flex items-center gap-3 p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800/60 min-w-0"
                  >
                    {isImg ? (
                      <img
                        src={att.url}
                        alt={att.originalName}
                        className="w-12 h-12 rounded-lg object-cover flex-shrink-0 border border-gray-200 dark:border-gray-700"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-primary-50 dark:bg-primary-950/60 text-primary-600 dark:text-primary-400 flex items-center justify-center flex-shrink-0">
                        {isCode ? <FileCode className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                        {att.originalName}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                        <span className="uppercase font-medium px-1.5 py-0.2 bg-gray-100 dark:bg-gray-700 rounded">
                          {ext.replace('.', '') || 'file'}
                        </span>
                        <span>{formatFileSize(att.size)}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveAttachment(idx)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors flex-shrink-0"
                      title="Remove attachment"
                      aria-label={`Remove ${att.originalName}`}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Optional Code Snippet */}
        <div className="pt-2 border-t border-gray-100 dark:border-gray-800 space-y-3">
          <div className="flex items-center justify-between">
            <label className="label !mb-0 flex items-center gap-1.5">
              <Code className="w-4 h-4 text-primary-500" />
              Optional Code Snippet
            </label>
            <select
              value={formData.language}
              onChange={(e) => setFormData({ ...formData, language: e.target.value })}
              className="text-xs border rounded p-1 dark:bg-gray-800 dark:border-gray-700"
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="cpp">C++</option>
              <option value="sql">SQL</option>
            </select>
          </div>
          <textarea
            rows={5}
            value={formData.codeSnippet}
            onChange={(e) => setFormData({ ...formData, codeSnippet: e.target.value })}
            placeholder="Paste code or error stack trace here..."
            className="input font-mono text-xs"
          />
        </div>

        <div className="flex flex-wrap justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
          <Link to={isEditMode ? `/community/posts/${editPostId}` : '/community'} className="btn-secondary text-sm px-4 py-2">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading || uploadingFiles}
            className="btn-primary text-sm px-6 py-2 flex items-center gap-2 shadow-md shadow-primary-500/25"
          >
            <Send className="w-4 h-4" />
            {loading ? (isEditMode ? 'Saving...' : 'Publishing...') : isEditMode ? 'Save Changes' : 'Publish Post'}
          </button>
        </div>
      </form>
    </div>
  );
}

