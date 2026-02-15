const mongoose = require('mongoose');

/**
 * User Schema - Stores all participants (farmer, trader, retailer)
 */
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  role: {
    type: String,
    required: true,
    enum: ['farmer', 'trader', 'retailer'],
    index: true
  },
  walletAddress: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    index: true
  },
  location: {
    type: String,
    required: true
  },
  trustScore: {
    type: Number,
    default: 100,
    min: 0,
    max: 100
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Compound indexes for faster queries
userSchema.index({ role: 1, trustScore: -1 }); // Get users by role sorted by trust
userSchema.index({ role: 1, createdAt: -1 }); // Get newest users by role
userSchema.index({ location: 1, role: 1 }); // Filter by location and role

// Text index for search
userSchema.index({ name: 'text', location: 'text' });

module.exports = mongoose.model('User', userSchema);
