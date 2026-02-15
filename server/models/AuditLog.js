const mongoose = require('mongoose');

/**
 * Audit Log Schema - Security tracking for suspicious actions
 */
const auditLogSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  batchId: {
    type: String
  },
  status: {
    type: String,
    enum: ['success', 'fail'],
    required: true
  },
  reason: {
    type: String
  },
  ipAddress: {
    type: String
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

// Index for fraud detection queries
auditLogSchema.index({ userId: 1, timestamp: -1 });
auditLogSchema.index({ batchId: 1 });
auditLogSchema.index({ status: 1 });

module.exports = mongoose.model('AuditLog', auditLogSchema);
