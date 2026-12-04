const path = require('path');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const {
  isCloudinaryConfigured,
  getCloudinaryStatus,
  uploadCommunityBufferToCloudinary,
  saveCommunityBufferToDisk,
  deleteStoredCommunityFile,
  COMMUNITY_IMAGE_EXTS,
} = require('../config/cloudinary');

const sanitizeAttachments = (rawAttachments, userId) => {
  if (!Array.isArray(rawAttachments)) return [];
  return rawAttachments
    .filter((att) => att && typeof att.url === 'string' && att.url.trim() && att.originalName)
    .map((att) => ({
      filename: String(att.filename || att.originalName).slice(0, 255),
      originalName: String(att.originalName).slice(0, 255),
      mimeType: String(att.mimeType || 'application/octet-stream').slice(0, 120),
      size: Number(att.size) || 0,
      url: String(att.url).trim(),
      publicId: String(att.publicId || ''),
      storageType: att.storageType === 'cloudinary' ? 'cloudinary' : 'local',
      resourceType: att.resourceType === 'image' ? 'image' : 'raw',
      isImage: Boolean(att.isImage),
      uploadedBy: att.uploadedBy || userId,
      uploadedAt: att.uploadedAt || new Date(),
    }));
};

const cleanupOrphanedAttachments = async (removedAttachments, excludePostId) => {
  if (!Array.isArray(removedAttachments) || removedAttachments.length === 0) return;
  for (const att of removedAttachments) {
    if (!att?.url) continue;
    const stillReferenced = await Post.exists({
      _id: { $ne: excludePostId },
      'attachments.url': att.url,
    });
    if (!stillReferenced) {
      await deleteStoredCommunityFile(att);
    }
  }
};

// @POST /api/community/upload
exports.uploadAttachments = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No files selected for upload.' });
    }

    const cloudStatus = getCloudinaryStatus();
    if (cloudStatus.invalidCloudName) {
      console.warn(
        `[Community Upload] Invalid CLOUDINARY_CLOUD_NAME ("${cloudStatus.cloudName}"). Falling back to server disk storage.`
      );
    }

    const uploaded = [];
    for (const file of req.files) {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const isImage = COMMUNITY_IMAGE_EXTS.includes(ext) || (file.mimetype || '').startsWith('image/');

      if (isCloudinaryConfigured) {
        const result = await uploadCommunityBufferToCloudinary(file.buffer, file.originalname, isImage);
        uploaded.push({
          filename: result.public_id || file.originalname,
          originalName: file.originalname,
          mimeType: file.mimetype || 'application/octet-stream',
          size: file.size,
          url: result.secure_url || result.url,
          publicId: result.public_id || '',
          storageType: 'cloudinary',
          resourceType: isImage ? 'image' : 'raw',
          isImage,
          uploadedBy: req.user.id,
        });
      } else {
        const filename = saveCommunityBufferToDisk(file.buffer, file.originalname, req.user.id);
        const baseUrl = `${req.protocol}://${req.get('host')}`;
        uploaded.push({
          filename,
          originalName: file.originalname,
          mimeType: file.mimetype || 'application/octet-stream',
          size: file.size,
          url: `${baseUrl}/uploads/community/${filename}`,
          publicId: '',
          storageType: 'local',
          resourceType: isImage ? 'image' : 'raw',
          isImage,
          uploadedBy: req.user.id,
        });
      }
    }

    res.status(200).json({ success: true, attachments: uploaded });
  } catch (error) {
    next(error);
  }
};

// @GET /api/community/posts
exports.getPosts = async (req, res, next) => {
  try {
    const { type, tags, search, page = 1, limit = 15, sortBy = '-createdAt' } = req.query;
    const query = { isHidden: false };
    if (type) query.type = type;
    if (tags) query.tags = { $in: tags.split(',') };
    if (search) query.$text = { $search: search };

    const posts = await Post.find(query)
      .populate('author', 'name avatar role college')
      .populate('commentCount')
      .sort(sortBy)
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Post.countDocuments(query);
    res.status(200).json({ success: true, total, posts });
  } catch (error) {
    next(error);
  }
};

// @GET /api/community/posts/:id
exports.getPost = async (req, res, next) => {
  try {
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    ).populate('author', 'name avatar role college bio');

    if (!post || post.isHidden) return res.status(404).json({ success: false, message: 'Post not found.' });

    const comments = await Comment.find({ post: post._id, isHidden: false, parentComment: null })
      .populate('author', 'name avatar role')
      .sort('createdAt');

    res.status(200).json({ success: true, post, comments });
  } catch (error) {
    next(error);
  }
};

// @POST /api/community/posts
exports.createPost = async (req, res, next) => {
  try {
    const attachments = sanitizeAttachments(req.body.attachments, req.user.id);
    const post = await Post.create({
      ...req.body,
      attachments,
      author: req.user.id,
    });
    await post.populate('author', 'name avatar role');
    res.status(201).json({ success: true, post });
  } catch (error) {
    next(error);
  }
};

// @PUT /api/community/posts/:id
exports.updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });
    if (post.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    const updateData = { ...req.body };
    let removedAttachments = [];
    if (req.body.attachments !== undefined) {
      const nextAttachments = sanitizeAttachments(req.body.attachments, req.user.id);
      const nextUrls = new Set(nextAttachments.map((a) => a.url));
      removedAttachments = (post.attachments || []).filter((oldAtt) => !nextUrls.has(oldAtt.url));
      updateData.attachments = nextAttachments;
    }

    const updated = await Post.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).populate('author', 'name avatar role');

    await cleanupOrphanedAttachments(removedAttachments, post._id);
    res.status(200).json({ success: true, post: updated });
  } catch (error) {
    next(error);
  }
};

// @DELETE /api/community/posts/:id
exports.deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });
    if (post.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }
    const existingAttachments = post.attachments || [];
    await Post.findByIdAndDelete(req.params.id);
    await Comment.deleteMany({ post: req.params.id });
    await cleanupOrphanedAttachments(existingAttachments, post._id);
    res.status(200).json({ success: true, message: 'Post deleted.' });
  } catch (error) {
    next(error);
  }
};

// @POST /api/community/posts/:id/vote
exports.votePost = async (req, res, next) => {
  try {
    const { voteType } = req.body; // 'up' or 'down'
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });

    const userId = req.user.id;
    if (voteType === 'up') {
      if (post.upvotes.includes(userId)) post.upvotes.pull(userId);
      else { post.upvotes.push(userId); post.downvotes.pull(userId); }
    } else {
      if (post.downvotes.includes(userId)) post.downvotes.pull(userId);
      else { post.downvotes.push(userId); post.upvotes.pull(userId); }
    }
    await post.save();
    res.status(200).json({ success: true, upvotes: post.upvotes.length, downvotes: post.downvotes.length });
  } catch (error) {
    next(error);
  }
};

// @POST /api/community/posts/:id/comments
exports.addComment = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });

    const comment = await Comment.create({ ...req.body, post: req.params.id, author: req.user.id });
    await comment.populate('author', 'name avatar role');

    // Notify post author
    if (post.author.toString() !== req.user.id) {
      await Notification.create({
        recipient: post.author,
        sender: req.user.id,
        type: 'post_reply',
        title: 'New reply on your post',
        body: `${req.user.name} replied to your post "${post.title.slice(0, 40)}"`,
        link: `/community/posts/${post._id}`,
      });
    }

    res.status(201).json({ success: true, comment });
  } catch (error) {
    next(error);
  }
};

// @POST /api/community/posts/:id/report
exports.reportPost = async (req, res, next) => {
  try {
    await Post.findByIdAndUpdate(req.params.id, { isReported: true, reportReason: req.body.reason });
    res.status(200).json({ success: true, message: 'Post reported. Our team will review it.' });
  } catch (error) {
    next(error);
  }
};

