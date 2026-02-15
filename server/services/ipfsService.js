/**
 * IPFS Service - Handles image uploads to Pinata
 */
const pinataSDK = require('@pinata/sdk');
const fs = require('fs');
const path = require('path');

// Initialize Pinata
const pinata = new pinataSDK(
  process.env.PINATA_API_KEY,
  process.env.PINATA_SECRET
);

/**
 * Upload file to IPFS via Pinata
 * @param {Buffer} fileBuffer - File buffer
 * @param {string} fileName - Original file name
 * @returns {Promise<string>} - IPFS hash
 */
const uploadToIPFS = async (fileBuffer, fileName) => {
  try {
    // Create temporary file
    const tempDir = path.join(__dirname, '../../temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    const tempPath = path.join(tempDir, `${Date.now()}-${fileName}`);
    fs.writeFileSync(tempPath, fileBuffer);

    // Upload to Pinata
    const readableStreamForFile = fs.createReadStream(tempPath);
    const options = {
      pinataMetadata: {
        name: fileName,
        keyvalues: {
          app: 'krishichain',
          timestamp: new Date().toISOString()
        }
      },
      pinataOptions: {
        cidVersion: 0
      }
    };

    const result = await pinata.pinFileToIPFS(readableStreamForFile, options);
    
    // Clean up temp file
    fs.unlinkSync(tempPath);

    return {
      ipfsHash: result.IpfsHash,
      pinataUrl: `https://gateway.pinata.cloud/ipfs/${result.IpfsHash}`,
      ipfsUrl: `ipfs://${result.IpfsHash}`
    };

  } catch (error) {
    console.error('IPFS upload error:', error);
    throw new Error('Failed to upload image to IPFS');
  }
};

/**
 * Upload JSON metadata to IPFS
 * @param {Object} metadata - JSON metadata object
 * @returns {Promise<string>} - IPFS hash
 */
const uploadJSONToIPFS = async (metadata) => {
  try {
    const options = {
      pinataMetadata: {
        name: metadata.name || 'metadata.json',
        keyvalues: {
          app: 'krishichain',
          type: 'metadata',
          timestamp: new Date().toISOString()
        }
      }
    };

    const result = await pinata.pinJSONToIPFS(metadata, options);

    return {
      ipfsHash: result.IpfsHash,
      pinataUrl: `https://gateway.pinata.cloud/ipfs/${result.IpfsHash}`,
      ipfsUrl: `ipfs://${result.IpfsHash}`
    };

  } catch (error) {
    console.error('IPFS JSON upload error:', error);
    throw new Error('Failed to upload metadata to IPFS');
  }
};

/**
 * Unpin file from IPFS
 * @param {string} hashToUnpin - IPFS hash to unpin
 */
const unpinFromIPFS = async (hashToUnpin) => {
  try {
    await pinata.unpin(hashToUnpin);
    return { success: true };
  } catch (error) {
    console.error('IPFS unpin error:', error);
    throw new Error('Failed to unpin from IPFS');
  }
};

module.exports = {
  uploadToIPFS,
  uploadJSONToIPFS,
  unpinFromIPFS
};
