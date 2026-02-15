/**
 * Hash Utility - Generates SHA256 hashes for data verification
 * Used to create tamper-proof fingerprints of batch data
 */
const crypto = require('crypto');

/**
 * Generate SHA256 hash from batch data
 * @param {Object} data - Batch data object
 * @returns {string} SHA256 hash
 */
const generateBatchHash = (data) => {
  const hashData = {
    batchId: data.batchId,
    farmerId: data.farmerId?.toString(),
    cropType: data.cropType,
    quantity: data.quantity,
    harvestDate: data.harvestDate?.toISOString ? data.harvestDate.toISOString() : data.harvestDate,
    organic: data.organic,
    farmLocation: data.farmLocation
  };
  
  const stringData = JSON.stringify(hashData, Object.keys(hashData).sort());
  return crypto.createHash('sha256').update(stringData).digest('hex');
};

/**
 * Generate hash from transaction data
 * @param {Object} data - Transaction data object
 * @returns {string} SHA256 hash
 */
const generateTransactionHash = (data) => {
  const hashData = {
    batchId: data.batchId,
    sellerId: data.sellerId?.toString(),
    buyerId: data.buyerId?.toString(),
    price: data.price,
    quantity: data.quantity,
    timestamp: data.timestamp?.toISOString ? data.timestamp.toISOString() : data.timestamp,
    location: data.location
  };
  
  const stringData = JSON.stringify(hashData, Object.keys(hashData).sort());
  return crypto.createHash('sha256').update(stringData).digest('hex');
};

/**
 * Verify if data matches a given hash
 * @param {Object} data - Data to verify
 * @param {string} hash - Expected hash
 * @param {string} type - 'batch' or 'transaction'
 * @returns {boolean} Verification result
 */
const verifyHash = (data, hash, type = 'batch') => {
  const generatedHash = type === 'batch' 
    ? generateBatchHash(data) 
    : generateTransactionHash(data);
  return generatedHash === hash;
};

module.exports = {
  generateBatchHash,
  generateTransactionHash,
  verifyHash
};
