/**
 * QR Code Controller - Handles QR generation for consumers
 */
const { QRCode, Batch, User } = require('../models');
const QRCodeLib = require('qrcode');
const crypto = require('crypto');

/**
 * Generate consumer QR code
 * POST /api/qr/generate
 */
const generateQR = async (req, res) => {
  try {
    const { batchId, generatedBy, finalPrice, expiryDate } = req.body;

    // Validate required fields
    if (!batchId || !generatedBy || !finalPrice) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    // Get batch details
    const batch = await Batch.findOne({ batchId });
    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Batch not found'
      });
    }

    // Get retailer details
    const retailer = await User.findById(generatedBy);
    if (!retailer) {
      return res.status(404).json({
        success: false,
        message: 'Retailer not found'
      });
    }

    // Generate unique QR ID
    const qrId = `QR${Date.now()}${Math.floor(Math.random() * 1000)}`;

    // Generate hash for QR verification
    const hashData = {
      batchId,
      retailerId: generatedBy,
      finalPrice,
      timestamp: Date.now()
    };
    const qrHash = crypto.createHash('sha256')
      .update(JSON.stringify(hashData))
      .digest('hex');

    // Generate QR code
    const verificationUrl = `${req.protocol}://${req.get('host')}/verify/${batchId}`;
    const qrCodeDataUrl = await QRCodeLib.toDataURL(verificationUrl, {
      width: 400,
      margin: 2,
      color: {
        dark: '#2E7D32',
        light: '#FFFFFF'
      }
    });

    // Save QR code record
    const qrCode = new QRCode({
      qrId,
      batchId,
      generatedBy,
      finalPrice,
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      qrHash,
      qrDataUrl: qrCodeDataUrl
    });

    await qrCode.save();

    res.status(201).json({
      success: true,
      message: 'QR code generated successfully',
      data: {
        qrCode: {
          qrId,
          batchId,
          finalPrice,
          qrHash,
          qrDataUrl
        },
        verificationUrl
      }
    });

  } catch (error) {
    console.error('Error generating QR:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate QR code',
      error: error.message
    });
  }
};

/**
 * Get QR code by batch ID
 * GET /api/qr/:batchId
 */
const getQRByBatch = async (req, res) => {
  try {
    const { batchId } = req.params;

    const qrCode = await QRCode.findOne({ batchId })
      .populate('generatedBy', 'name location');

    if (!qrCode) {
      return res.status(404).json({
        success: false,
        message: 'QR code not found for this batch'
      });
    }

    res.json({
      success: true,
      data: qrCode
    });

  } catch (error) {
    console.error('Error fetching QR:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch QR code',
      error: error.message
    });
  }
};

module.exports = {
  generateQR,
  getQRByBatch
};
