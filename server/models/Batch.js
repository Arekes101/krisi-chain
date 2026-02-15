const mongoose = require('mongoose');

/**
 * Batch Schema - Core table for produce batches
 * Each produce harvest = 1 batch
 */
const batchSchema = new mongoose.Schema({
  batchId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  farmerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  cropType: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 0
  },
  harvestDate: {
    type: Date,
    required: true
  },
  organic: {
    type: Boolean,
    default: false
  },
  pesticideUsed: {
    type: Boolean,
    default: false
  },
  farmLocation: {
    type: String,
    required: true
  },
  farmCoordinates: {
    latitude: {
      type: Number,
      required: true
    },
    longitude: {
      type: Number,
      required: true
    }
  },
  images: [{
    type: String // IPFS hashes
  }],
  blockchainHash: {
    type: String,
    required: true
  },
  currentOwner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  currentOwnerWallet: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'sold', 'expired'],
    default: 'active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Compound indexes for faster queries
batchSchema.index({ farmerId: 1, createdAt: -1 }); // Get farmer's batches sorted by date
batchSchema.index({ currentOwner: 1, status: 1 }); // Get active batches by owner
batchSchema.index({ cropType: 1, status: 1 }); // Search by crop type
batchSchema.index({ organic: 1, status: 1 }); // Filter organic batches
batchSchema.index({ quantity: 1 }); // Range queries on quantity
batchSchema.index({ createdAt: -1 }); // Sort by newest
batchSchema.index({ batchId: 1, status: 1 }); // Lookup with status filter

// Text index for search
batchSchema.index({ cropType: 'text', farmLocation: 'text' });

module.exports = mongoose.model('Batch', batchSchema);
