const mongoose = require('mongoose');

/**
 * QR Code Schema - Tracks consumer QR generation
 */
const qrCodeSchema = new mongoose.Schema({
  qrId: {
    type: String,
    required: true,
    unique: true
  },
  batchId: {
    type: String,
    required: true,
    index: true
  },
  generatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  finalPrice: {
    type: Number,
    required: true,
    min: 0
  },
  expiryDate: {
    type: Date
  },
  qrHash: {
    type: String,
    required: true
  },
  qrDataUrl: {
    type: String // Base64 encoded QR image
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('QRCode', qrCodeSchema);
