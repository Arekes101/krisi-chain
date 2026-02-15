/**
 * QR Code Routes
 */
const express = require('express');
const router = express.Router();
const qrController = require('../controllers/qrController');

// POST /api/qr/generate - Generate QR code
router.post('/generate', qrController.generateQR);

// GET /api/qr/:batchId - Get QR code by batch ID
router.get('/:batchId', qrController.getQRByBatch);

module.exports = router;
