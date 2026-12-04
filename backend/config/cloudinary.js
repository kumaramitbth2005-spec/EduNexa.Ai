const fs = require('fs');
const path = require('path');
const multer = require('multer');

// Ensure local upload directories exist as fallback
const avatarDir = path.join(__dirname, '../uploads/avatars');
const materialDir = path.join(__dirname, '../uploads/materials');
const communityDir = path.join(__dirname, '../uploads/community');
if (!fs.existsSync(avatarDir)) fs.mkdirSync(avatarDir, { recursive: true });
if (!fs.existsSync(materialDir)) fs.mkdirSync(materialDir, { recursive: true });
if (!fs.existsSync(communityDir)) fs.mkdirSync(communityDir, { recursive: true });

const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();

const isPlaceholder = (val) => !val || val.toLowerCase().includes('your_');
const isValidCloudNameFormat = (val) =>
  Boolean(val) &&
  !isPlaceholder(val) &&
  /^[a-z0-9_-]+$/.test(val) &&
  val.toLowerCase() !== 'edunexa';

const getCloudinaryStatus = () => {
  const missingVars = [];
  if (isPlaceholder(cloudName)) missingVars.push('CLOUDINARY_CLOUD_NAME');
  if (isPlaceholder(apiKey)) missingVars.push('CLOUDINARY_API_KEY');
  if (isPlaceholder(apiSecret)) missingVars.push('CLOUDINARY_API_SECRET');

  const invalidCloudName = Boolean(cloudName) && !isValidCloudNameFormat(cloudName);
  return {
    configured: missingVars.length === 0 && !invalidCloudName,
    missingVars,
    invalidCloudName,
    cloudName: invalidCloudName ? cloudName : undefined,
  };
};

// Check if Cloudinary is configured with non-placeholder, valid values
const isCloudinaryConfigured = getCloudinaryStatus().configured;

let cloudinary = null;
let materialStorage = null;

if (isCloudinaryConfigured) {
  try {
    cloudinary = require('cloudinary').v2;
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });

    const { CloudinaryStorage } = require('multer-storage-cloudinary');

    materialStorage = new CloudinaryStorage({
      cloudinary,
      params: async (req, file) => {
        return {
          folder: 'edunexa/materials',
          resource_type: file.mimetype === 'application/pdf' ? 'raw' : 'auto',
          allowed_formats: ['pdf', 'doc', 'docx', 'ppt', 'pptx', 'jpg', 'png'],
        };
      },
    });
  } catch (err) {
    console.warn('Cloudinary initialization failed, falling back to local storage:', err.message);
  }
}

if (!materialStorage) {
  materialStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, materialDir),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      cb(null, `material-${uniqueSuffix}${ext}`);
    },
  });
}

// Use memory storage for profile avatars so uploadAvatar can validate,
// upload to Cloudinary with explicit error handling, or fall back to local disk cleanly.
const uploadProfile = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype.toLowerCase())) {
      cb(null, true);
    } else {
      cb(new Error('Invalid image type. Only JPG, JPEG, PNG, and WebP are allowed.'), false);
    }
  },
});

const uploadAvatarBufferToCloudinary = (buffer) =>
  new Promise((resolve, reject) => {
    if (!cloudinary || !isCloudinaryConfigured) {
      return reject(new Error('Cloudinary is not configured.'));
    }
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'edunexa/profiles',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
        transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });

const saveAvatarBufferToDisk = (buffer, originalname, userId) => {
  const ext = path.extname(originalname || '').toLowerCase() || '.jpg';
  const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.jpg';
  const filename = `avatar-${userId || 'user'}-${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExt}`;
  const fullPath = path.join(avatarDir, filename);
  fs.writeFileSync(fullPath, buffer);
  return filename;
};

const uploadMaterial = multer({
  storage: materialStorage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'image/jpeg',
      'image/png',
    ];
    if (allowedTypes.includes(file.mimetype)) cb(null, true);
    else cb(new Error('File type not supported. Allowed: PDF, Word, PowerPoint, Images.'), false);
  },
});

const COMMUNITY_ALLOWED_EXTS = [
  '.jpg', '.jpeg', '.png', '.webp',
  '.pdf', '.doc', '.docx',
  '.txt',
  '.java', '.js', '.py', '.c', '.cpp', '.html', '.css', '.sql',
];
const COMMUNITY_IMAGE_EXTS = ['.jpg', '.jpeg', '.png', '.webp'];

const uploadCommunityFiles = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 5 }, // 10MB per file, max 5 files
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (COMMUNITY_ALLOWED_EXTS.includes(ext)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          `Unsupported file type (${ext || file.mimetype}). Allowed: JPG, JPEG, PNG, WEBP, PDF, DOC, DOCX, TXT, JAVA, JS, PY, C, CPP, HTML, CSS, SQL.`
        ),
        false
      );
    }
  },
});

const uploadCommunityBufferToCloudinary = (buffer, originalname, isImage) =>
  new Promise((resolve, reject) => {
    if (!cloudinary || !isCloudinaryConfigured) {
      return reject(new Error('Cloudinary is not configured.'));
    }
    const ext = path.extname(originalname || '').toLowerCase();
    const baseName = path
      .basename(originalname || 'attachment', ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40);
    const uniqueId = `${baseName}-${Date.now()}-${Math.round(Math.random() * 1e6)}`;

    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'edunexa/community',
        resource_type: isImage ? 'image' : 'raw',
        public_id: isImage ? uniqueId : `${uniqueId}${ext}`,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });

const saveCommunityBufferToDisk = (buffer, originalname, userId) => {
  const ext = path.extname(originalname || '').toLowerCase();
  const safeExt = COMMUNITY_ALLOWED_EXTS.includes(ext) ? ext : '';
  const filename = `post-${userId || 'user'}-${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExt}`;
  const fullPath = path.join(communityDir, filename);
  fs.writeFileSync(fullPath, buffer);
  return filename;
};

const deleteStoredCommunityFile = async (attachment) => {
  if (!attachment) return;
  try {
    if (attachment.storageType === 'cloudinary' && attachment.publicId && cloudinary) {
      await cloudinary.uploader
        .destroy(attachment.publicId, { resource_type: attachment.resourceType || (attachment.isImage ? 'image' : 'raw') })
        .catch(() => {});
    } else if (attachment.url && attachment.url.includes('/uploads/community/')) {
      const filename = attachment.url.split('/uploads/community/').pop().split('?')[0];
      const fullPath = path.join(communityDir, filename);
      if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
    }
  } catch (_) {}
};

const uploadStudyPdf = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const allowedMimes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'image/jpeg',
      'image/jpg',
      'image/png',
    ];
    const allowedExts = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.jpg', '.jpeg', '.png'];
    if (allowedMimes.includes((file.mimetype || '').toLowerCase()) || allowedExts.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file format. Please upload a PDF, Word, PowerPoint, or image file.'), false);
    }
  },
});

const uploadMaterialBufferToCloudinary = (buffer, originalname, mimetype) =>
  new Promise((resolve, reject) => {
    if (!cloudinary || !isCloudinaryConfigured) {
      return reject(new Error('Cloudinary is not configured.'));
    }
    const ext = path.extname(originalname || '').toLowerCase() || '.pdf';
    const baseName = path
      .basename(originalname || 'material', ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40);
    const isPdfOrDoc = mimetype === 'application/pdf' || ext === '.pdf' || ['.doc', '.docx', '.ppt', '.pptx'].includes(ext);

    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'edunexa/materials',
        resource_type: isPdfOrDoc ? 'raw' : 'auto',
        public_id: `${baseName}-${Date.now()}${isPdfOrDoc ? ext : ''}`,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });

const saveMaterialBufferToDisk = (buffer, originalname, userId) => {
  const ext = path.extname(originalname || '').toLowerCase() || '.pdf';
  const safeExt = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.jpg', '.jpeg', '.png'].includes(ext) ? ext : '.pdf';
  const filename = `material-${userId || 'user'}-${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExt}`;
  const fullPath = path.join(materialDir, filename);
  fs.writeFileSync(fullPath, buffer);
  return filename;
};

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  getCloudinaryStatus,
  uploadProfile,
  uploadMaterial,
  uploadStudyPdf,
  uploadAvatarBufferToCloudinary,
  saveAvatarBufferToDisk,
  uploadMaterialBufferToCloudinary,
  saveMaterialBufferToDisk,
  uploadCommunityFiles,
  uploadCommunityBufferToCloudinary,
  saveCommunityBufferToDisk,
  deleteStoredCommunityFile,
  COMMUNITY_IMAGE_EXTS,
};
