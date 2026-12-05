const express = require('express');
const router = express.Router();
const {
  generateCertificate,
  getCertificateById,
  getMyCertificates,
} = require('../controllers/certificateController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/generate/:courseId', protect, authorize('student', 'admin'), generateCertificate);
router.get('/my-certificates', protect, authorize('student', 'admin'), getMyCertificates);
router.get('/:certificateId', getCertificateById); // Public verification

module.exports = router;
