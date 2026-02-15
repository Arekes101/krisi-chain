const mongoose = require('mongoose');

/**
 * Transaction Schema - Records each resale/transfer in the supply chain
 */
const transactionSchema = new mongoose.Schema({
  txId: {
    type: String,
    required: true,
    unique: true
  },
  batchId: {
    type: String,
    required: true,
    index: true
  },
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sellerWallet: {
    type: String,
    required: true
  },
  buyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  buyerWallet: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  quantity: {
    type: Number,
    required: true,
    min: 0
  },
  location: {
    type: String,
    required: true
  },
  coordinates: {
    latitude: {
      type: Number
    },
    longitude: {
      type: Number
    }
  },
  transportType: {
    type: String,
    enum: ['truck', 'van', 'train', 'other'],
    default: 'truck'
  },
  storageCondition: {
    type: String,
    enum: ['cold', 'normal', 'frozen'],
    default: 'normal'
  },
  qualityGrade: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  // Status: pending, accepted, rejected, completed
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'completed'],
    default: 'pending'
  },
  // Request message from buyer
  buyerMessage: {
    type: String,
    default: ''
  },
  // Response message from seller
  sellerMessage: {
    type: String,
    default: ''
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  // When the request was accepted
  acceptedAt: {
    type: Date
  },
  blockNumber: {
    type: String
  },
  txHash: {
    type: String
  }
});

// Compound indexes for faster queries
transactionSchema.index({ batchId: 1, timestamp: 1 }); // Get batch timeline
transactionSchema.index({ sellerId: 1, status: 1 }); // Get seller's active transactions
transactionSchema.index({ buyerId: 1, status: 1 }); // Get buyer's active transactions
transactionSchema.index({ status: 1, timestamp: -1 }); // Get pending requests sorted by date
transactionSchema.index({ sellerId: 1, timestamp: -1 }); // Get seller's transaction history
transactionSchema.index({ buyerId: 1, timestamp: -1 }); // Get buyer's transaction history
transactionSchema.index({ txHash: 1 }); // Lookup by blockchain tx hash

module.exports = mongoose.model('Transaction', transactionSchema);
