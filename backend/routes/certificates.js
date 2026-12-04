const express = require('express');
const router = express.Router();
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const {
  checkCertificateEligibility,
  generateCertificate,
  verifyCertificate,
  getCertificateDetails,
  getMyCertificates,
  revokeCertificate,
  restoreCertificate,
} = require('../controllers/certificateController');

// Authenticated student's certificates
router.get('/my', protect, getMyCertificates);

// Course-scoped certificate actions
router.get('/course/:courseId/eligibility', protect, checkCertificateEligibility);
router.post('/course/:courseId/generate', protect, generateCertificate);

// Public Certificate Verification
router.get('/verify/:certificateId', verifyCertificate);

// Admin revocation / restoration
router.put('/:certificateId/revoke', protect, authorize('admin'), revokeCertificate);
router.put('/:certificateId/restore', protect, authorize('admin'), restoreCertificate);

// Retrieve full certificate by ID
router.get('/:certificateId', optionalAuth, getCertificateDetails);

module.exports = router;

