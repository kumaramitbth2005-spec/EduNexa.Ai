const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getMaterials,
  getMaterial,
  uploadMaterial,
  updateMaterial,
  deleteMaterial,
  trackDownload,
  downloadMaterial,
  retryExtraction,
  askMaterialAI,
} = require('../controllers/materialController');
const { uploadStudyPdf } = require('../config/cloudinary');

router.get('/', protect, getMaterials);
router.get('/:id', protect, getMaterial);
router.get('/:id/download', protect, downloadMaterial);
router.post('/', protect, uploadStudyPdf.single('file'), uploadMaterial);
router.post('/:id/retry-extraction', protect, retryExtraction);
router.post('/:id/ai', protect, askMaterialAI);
router.put('/:id', protect, authorize('teacher', 'admin'), updateMaterial);
router.delete('/:id', protect, deleteMaterial);
router.post('/:id/download', protect, trackDownload);

module.exports = router;

