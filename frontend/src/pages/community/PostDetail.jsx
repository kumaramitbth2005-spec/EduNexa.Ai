import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { communityService } from '../../services';
import { useAuth } from '../../context/AuthContext';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  MessageSquare, ThumbsUp, ThumbsDown, ArrowLeft, Send,
  User, CheckCircle2, AlertTriangle, MessageCircle, Code,
  Paperclip, FileText, FileCode, Download, ExternalLink, Edit3, Trash2, X
} from 'lucide-react';
import toast from 'react-hot-toast';

const IMAGE_EXTS = ['.jpg', '.jpeg', '.png', '.webp'];
const CODE_EXTS = ['.java', '.js', '.py', '.c', '.cpp', '.html', '.css', '.sql'];

const getExt = (name = '') => {
  const idx = name.lastIndexOf('.');
  return idx >= 0 ? name.slice(idx).toLowerCase() : '';
};

const formatFileSize = (bytes = 0) => {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      const res = await communityService.getPost(id);
      setPost(res.data.post);
      setComments(res.data.comments || []);
    } catch (err) {
      toast.error('Failed to load discussion details');
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (voteType) => {
    try {
      const res = await communityService.votePost(id, voteType);
      setPost((prev) => ({
        ...prev,
        upvotes: { length: res.data.upvotes },
        downvotes: { length: res.data.downvotes },
      }));
    } catch {
      toast.error('Failed to vote');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      setSubmittingComment(true);
      const res = await communityService.addComment(id, { content: newComment });
      setComments((prev) => [...prev, res.data.comment]);
      setNewComment('');
      toast.success('Reply posted!');
    } catch (err) {
      toast.error('Failed to post reply');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleReport = async () => {
    const reason = prompt('Please specify why you are reporting this content:');
    if (!reason) return;
    try {
      await communityService.reportPost(id, reason);
      toast.success('Report submitted for moderation');
    } catch {
      toast.error('Report failed');
    }
  };

  const handleDeletePost = async () => {
    if (!window.confirm('Are you sure you want to delete this post and its attachments?')) return;
    try {
      await communityService.deletePost(id);
      toast.success('Post deleted');
      navigate('/community');
    } catch {
      toast.error('Failed to delete post');
    }
  };

  const handleDownloadAttachment = async (att) => {
    try {
      const response = await fetch(att.url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = att.originalName || 'attachment';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(att.url, '_blank', 'noopener,noreferrer');
    }
  };

  if (loading) {
    return (
      <div className="card p-12 text-center">
        <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-gray-500">Loading conversation thread...</p>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="card p-12 text-center">
        <h3 className="text-lg font-bold">Discussion not found</h3>
        <Link to="/community" className="btn-primary text-xs mt-4 inline-block">Back to Community</Link>
      </div>
    );
  }

  const currentUserId = user?._id || user?.id;
  const isOwner = Boolean(currentUserId && (post.author?._id === currentUserId || post.author === currentUserId));
  const canManage = isOwner || user?.role === 'admin';
  const attachments = Array.isArray(post.attachments) ? post.attachments : [];
  const imageAttachments = attachments.filter((a) => a.isImage || IMAGE_EXTS.includes(getExt(a.originalName)));
  const fileAttachments = attachments.filter((a) => !(a.isImage || IMAGE_EXTS.includes(getExt(a.originalName))));

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl pb-12">
      {/* Back button */}
      <Link to="/community" className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-primary-600 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Community
      </Link>

      {/* Main Post Card */}
      <div className="card p-4 sm:p-6 md:p-8 space-y-6 shadow-md">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-indigo-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {post.author?.name?.charAt(0) || 'U'}
            </div>
            <div className="min-w-0">
              <h4 className="font-bold text-sm text-gray-900 dark:text-white truncate">{post.author?.name}</h4>
              <p className="text-xs text-gray-400 truncate">
                {post.author?.college || 'Student'} • {new Date(post.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-primary-50 dark:bg-primary-950 text-primary-600">
              {post.type}
            </span>
            {canManage && (
              <>
                <Link
                  to={`/community/posts/${post._id}/edit`}
                  className="p-1.5 rounded-lg text-gray-500 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-950/40 transition-colors"
                  title="Edit post"
                >
                  <Edit3 className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={handleDeletePost}
                  className="p-1.5 rounded-lg text-gray-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                  title="Delete post"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </>
            )}
            <button onClick={handleReport} className="p-1.5 text-gray-400 hover:text-rose-500" title="Report post">
              <AlertTriangle className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white leading-tight">
          {post.title}
        </h1>

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {post.tags.map((t, idx) => (
              <span key={idx} className="text-xs text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/60 px-2 py-0.5 rounded-md font-medium">
                #{t}
              </span>
            ))}
          </div>
        )}

        {/* Content Markdown */}
        <div className="prose dark:prose-invert max-w-none text-sm leading-relaxed whitespace-pre-wrap text-gray-800 dark:text-gray-200">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {post.content}
          </ReactMarkdown>
        </div>

        {/* Optional Code Snippet */}
        {post.codeSnippet && (
          <div className="rounded-xl overflow-hidden bg-gray-950 text-gray-100 p-4 font-mono text-xs">
            <div className="text-[11px] text-gray-400 pb-2 mb-2 border-b border-gray-800 flex items-center gap-1.5">
              <Code className="w-3.5 h-3.5 text-primary-400" />
              <span>{post.language || 'Code Snippet'}</span>
            </div>
            <pre className="overflow-x-auto">{post.codeSnippet}</pre>
          </div>
        )}

        {/* Attached Files */}
        {attachments.length > 0 && (
          <div className="space-y-3 pt-2 border-t border-gray-100 dark:border-gray-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
              <Paperclip className="w-3.5 h-3.5 text-primary-500" />
              Attachments ({attachments.length})
            </h3>

            {imageAttachments.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {imageAttachments.map((img, idx) => (
                  <div
                    key={`${img.url}-${idx}`}
                    className="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxImage(img)}
                      className="w-full block overflow-hidden bg-black/5"
                    >
                      <img
                        src={img.url}
                        alt={img.originalName}
                        className="w-full max-h-64 object-cover hover:scale-[1.02] transition-transform duration-200"
                      />
                    </button>
                    <div className="px-3 py-2 flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-medium text-gray-700 dark:text-gray-200">
                        {img.originalName}
                      </span>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <a
                          href={img.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg text-gray-500 hover:text-primary-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                          title="Open image"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDownloadAttachment(img)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-primary-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                          title="Download image"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {fileAttachments.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {fileAttachments.map((file, idx) => {
                  const ext = getExt(file.originalName);
                  const isCode = CODE_EXTS.includes(ext);
                  return (
                    <div
                      key={`${file.url}-${idx}`}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-800/60 min-w-0"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-lg bg-primary-50 dark:bg-primary-950/60 text-primary-600 dark:text-primary-400 flex items-center justify-center flex-shrink-0">
                          {isCode ? <FileCode className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                            {file.originalName}
                          </p>
                          <p className="text-[11px] text-gray-500 dark:text-gray-400">
                            <span className="uppercase">{ext.replace('.', '') || 'file'}</span>
                            {file.size ? ` • ${formatFileSize(file.size)}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 flex-shrink-0">
                        <a
                          href={file.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg text-gray-500 hover:text-primary-600 hover:bg-white dark:hover:bg-gray-700 transition-colors"
                          title="Open file"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDownloadAttachment(file)}
                          className="p-2 rounded-lg text-gray-500 hover:text-primary-600 hover:bg-white dark:hover:bg-gray-700 transition-colors"
                          title="Download file"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Post Actions Footer */}
        <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleVote('up')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <ThumbsUp className="w-4 h-4 text-primary-600" />
              <span className="font-bold">{post.upvotes?.length || 0}</span>
            </button>
            <button
              onClick={() => handleVote('down')}
              className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <ThumbsDown className="w-4 h-4 text-gray-400" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <MessageCircle className="w-4 h-4" />
            <span>{comments.length} replies</span>
          </div>
        </div>
      </div>

      {/* Comments Thread */}
      <div className="space-y-4">
        <h3 className="font-bold text-base text-gray-900 dark:text-white">
          Replies & Answers ({comments.length})
        </h3>

        {/* Add Comment Form */}
        <form onSubmit={handleAddComment} className="card p-4 space-y-3">
          <textarea
            rows={3}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a constructive response or solution..."
            className="input text-sm"
            required
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submittingComment || !newComment.trim()}
              className="btn-primary text-xs px-5 py-2 flex items-center gap-1.5 shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              {submittingComment ? 'Posting...' : 'Post Reply'}
            </button>
          </div>
        </form>

        {/* Existing Comments */}
        <div className="space-y-3">
          {comments.map((comment) => (
            <div key={comment._id} className="card p-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-950 text-primary-700 flex items-center justify-center font-bold text-[10px]">
                    {comment.author?.name?.charAt(0) || 'U'}
                  </div>
                  <span className="font-bold text-gray-800 dark:text-gray-200">{comment.author?.name}</span>
                  <span className="text-gray-400">• {new Date(comment.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <p className="text-xs md:text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                {comment.content}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Image Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-w-4xl w-full max-h-[90dvh] flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="self-end p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
              aria-label="Close image preview"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxImage.url}
              alt={lightboxImage.originalName}
              className="max-h-[75dvh] max-w-full rounded-xl object-contain shadow-2xl"
            />
            <div className="flex items-center gap-3 text-xs text-white/90">
              <span className="truncate max-w-xs">{lightboxImage.originalName}</span>
              <button
                type="button"
                onClick={() => handleDownloadAttachment(lightboxImage)}
                className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

