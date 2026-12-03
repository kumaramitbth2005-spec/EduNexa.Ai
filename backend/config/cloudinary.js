const fs = require('fs');
const path = require('path');
const multer = require('multer');

// Ensure local upload directories exist as fallback
const avatarDir = path.join(__dirname, '../uploads/avatars');
const materialDir = path.join(__dirname, '../uploads/materials');
if (!fs.existsSync(avatarDir)) fs.mkdirSync(avatarDir, { recursive: true });
if (!fs.existsSync(materialDir)) fs.mkdirSync(materialDir, { recursive: true });

const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();

// Check if Cloudinary is configured with non-placeholder values
const isCloudinaryConfigured = Boolean(
  cloudName &&
  apiKey &&
  apiSecret &&
  !cloudName.includes('your_') &&
  !apiKey.includes('your_') &&
  !apiSecret.includes('your_')
);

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

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  uploadProfile,
  uploadMaterial,
  uploadAvatarBufferToCloudinary,
  saveAvatarBufferToDisk,
};
