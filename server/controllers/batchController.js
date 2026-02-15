/**
 * Batch Controller - Handles batch creation and management
 */
const { Batch, User, Transaction, QRCode } = require('../models');
const blockchainService = require('../services/blockchainService');
const { generateBatchHash } = require('../utils/hashUtil');
const { getCoordinates } = require('../utils/geocode');
const QRCodeLib = require('qrcode');

/**
 * Create a new produce batch
 * POST /api/batch/create
 */
const createBatch = async (req, res) => {
  try {
    const {
      farmerId,
      cropType,
      quantity,
      harvestDate,
      organic,
      pesticideUsed,
      farmLocation,
      farmCoordinates: clientCoordinates,
      images
    } = req.body;

    // Validate required fields
    if (!farmerId || !cropType || !quantity || !harvestDate || !farmLocation) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    // Get farmer details
    const farmer = await User.findById(farmerId);
    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: 'Farmer not found'
      });
    }

    // Generate unique batch ID
    const batchId = `KRISHI${Date.now()}${Math.floor(Math.random() * 1000)}`;

    // Create batch data for hash generation
    const batchData = {
      batchId,
      farmerId: farmer._id,
      cropType,
      quantity,
      harvestDate: new Date(harvestDate),
      organic: organic || false,
      farmLocation
    };

    // Generate hash for blockchain
    const blockchainHash = generateBatchHash(batchData);

    // Get coordinates - use client-provided coordinates if available, otherwise geocode
    let batchCoordinates;
    if (clientCoordinates && clientCoordinates.latitude && clientCoordinates.longitude) {
      batchCoordinates = {
        latitude: clientCoordinates.latitude,
        longitude: clientCoordinates.longitude
      };
    } else {
      batchCoordinates = getCoordinates(farmLocation);
    }

    // Save batch to database
    const batch = new Batch({
      batchId,
      farmerId: farmer._id,
      cropType,
      quantity,
      harvestDate: new Date(harvestDate),
      organic: organic || false,
      pesticideUsed: pesticideUsed || false,
      farmLocation,
      farmCoordinates: batchCoordinates,
      images: images || [],
      blockchainHash,
      currentOwner: farmer._id,
      currentOwnerWallet: farmer.walletAddress
    });

    await batch.save();

    // Try to create batch on blockchain (if configured)
    let blockchainTx = null;
    try {
      blockchainTx = await blockchainService.createBatchOnChain(
        batchId,
        cropType,
        farmLocation,
        Math.floor(new Date(harvestDate).getTime() / 1000),
        blockchainHash
      );

      // Update batch with blockchain transaction hash
      if (blockchainTx) {
        batch.blockchainTxHash = blockchainTx.txHash;
        await batch.save();
      }
    } catch (blockchainError) {
      console.warn('Blockchain transaction failed (may not be configured):', blockchainError.message);
      // Continue - batch is still saved in database
    }

    // Generate QR code
    const qrData = `${req.protocol}://${req.get('host')}/verify/${batchId}`;
    const qrCodeDataUrl = await QRCodeLib.toDataURL(qrData);

    res.status(201).json({
      success: true,
      message: 'Batch created successfully',
      data: {
        batch,
        qrCode: qrCodeDataUrl,
        blockchainTx
      }
    });

  } catch (error) {
    console.error('Error creating batch:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create batch',
      error: error.message
    });
  }
};

/**
 * Get batch details by ID
 * GET /api/batch/:id
 */
const getBatch = async (req, res) => {
  try {
    const { id } = req.params;

    const batch = await Batch.findOne({ batchId: id })
      .populate('farmerId', 'name phone location trustScore')
      .populate('currentOwner', 'name phone role');

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Batch not found'
      });
    }

    // Get transaction history
    const transactions = await Transaction.find({ batchId: id })
      .populate('sellerId buyerId', 'name role location')
      .sort({ timestamp: 1 });

    res.json({
      success: true,
      data: {
        batch,
        transactions
      }
    });

  } catch (error) {
    console.error('Error fetching batch:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch batch',
      error: error.message
    });
  }
};

/**
 * Get all batches for a farmer
 * GET /api/batch/farmer/:farmerId
 */
const getFarmerBatches = async (req, res) => {
  try {
    const { farmerId } = req.params;

    const batches = await Batch.find({ farmerId })
      .populate('currentOwner', 'name role')
      .sort({ createdAt: -1 });

    // Get transaction history and QR code for each batch
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const batchesWithTransactions = await Promise.all(
      batches.map(async (batch) => {
        const transactions = await Transaction.find({ batchId: batch.batchId })
          .populate('sellerId', 'name role')
          .populate('buyerId', 'name role')
          .sort({ timestamp: 1 });
        
        // Check if there's a QR code for this batch
        const qrCode = await QRCode.findOne({ batchId: batch.batchId });
        
        // Generate QR code URL if not exists
        let qrCodeUrl = null;
        if (!qrCode) {
          const verificationUrl = `${clientUrl}/verify/${batch.batchId}`;
          qrCodeUrl = await QRCodeLib.toDataURL(verificationUrl);
        } else {
          qrCodeUrl = qrCode.qrDataUrl;
        }
        
        return {
          ...batch.toObject(),
          transactions,
          qrCode: qrCodeUrl
        };
      })
    );

    res.json({
      success: true,
      data: batchesWithTransactions
    });

  } catch (error) {
    console.error('Error fetching farmer batches:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch batches',
      error: error.message
    });
  }
};

/**
 * Get all batches owned by a user (trader/retailer)
 * GET /api/batch/owner/:userId
 */
const getOwnedBatches = async (req, res) => {
  try {
    const { userId } = req.params;

    const batches = await Batch.find({ currentOwner: userId, status: 'active' })
      .populate('farmerId', 'name phone')
      .sort({ createdAt: -1 });

    // Get transaction history for each batch
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const batchesWithTransactions = await Promise.all(
      batches.map(async (batch) => {
        const transactions = await Transaction.find({ batchId: batch.batchId })
          .populate('sellerId', 'name role')
          .populate('buyerId', 'name role')
          .sort({ timestamp: 1 });
        
        // Check if there's a QR code for this batch
        const qrCode = await QRCode.findOne({ batchId: batch.batchId });
        
        // Generate QR code URL if not exists
        let qrCodeUrl = null;
        if (!qrCode) {
          const verificationUrl = `${clientUrl}/verify/${batch.batchId}`;
          qrCodeUrl = await QRCodeLib.toDataURL(verificationUrl);
        } else {
          qrCodeUrl = qrCode.qrDataUrl;
        }
        
        return {
          ...batch.toObject(),
          transactions,
          qrCode: qrCodeUrl
        };
      })
    );

    res.json({
      success: true,
      data: batchesWithTransactions
    });

  } catch (error) {
    console.error('Error fetching owned batches:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch batches',
      error: error.message
    });
  }
};

/**
 * Get complete batch history with verification
 * GET /api/batch/:id/history
 */
const getBatchHistory = async (req, res) => {
  try {
    const { id } = req.params;

    const batch = await Batch.findOne({ batchId: id })
      .populate('farmerId', 'name phone location trustScore walletAddress')
      .populate('currentOwner', 'name phone role walletAddress');

    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Batch not found'
      });
    }

    // Get transaction history
    const transactions = await Transaction.find({ batchId: id })
      .populate('sellerId buyerId', 'name role location walletAddress trustScore')
      .sort({ timestamp: 1 });

    // Verify batch integrity
    let isVerified = false;
    try {
      const currentHash = generateBatchHash(batch);
      isVerified = await blockchainService.verifyBatchOnChain(id, currentHash);
    } catch (verifyError) {
      console.warn('Blockchain verification failed:', verifyError.message);
      // Fallback: verify against stored hash
      const currentHash = generateBatchHash(batch);
      isVerified = currentHash === batch.blockchainHash;
    }

    // Calculate price progression
    const priceProgression = [
      { stage: 'Farm', price: batch.quantity * 10 }, // Estimated
      ...transactions.map(tx => ({
        stage: tx.buyerId?.role || 'Trader',
        price: tx.price,
        date: tx.timestamp
      }))
    ];

    res.json({
      success: true,
      data: {
        batch,
        transactions,
        isVerified,
        priceProgression,
        totalTransactions: transactions.length
      }
    });

  } catch (error) {
    console.error('Error fetching batch history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch batch history',
      error: error.message
    });
  }
};

/**
 * Search and filter batches
 * GET /api/batch/search
 * Query params: cropType, organic, minQuantity, maxQuantity, status, page, limit
 */
const searchBatches = async (req, res) => {
  try {
    const {
      cropType,
      organic,
      minQuantity,
      maxQuantity,
      status = 'active',
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = {};

    if (cropType) {
      filter.cropType = { $regex: cropType, $options: 'i' };
    }

    if (organic !== undefined) {
      filter.organic = organic === 'true';
    }

    if (minQuantity || maxQuantity) {
      filter.quantity = {};
      if (minQuantity) filter.quantity.$gte = parseFloat(minQuantity);
      if (maxQuantity) filter.quantity.$lte = parseFloat(maxQuantity);
    }

    if (status) {
      filter.status = status;
    }

    // Pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Sorting
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Execute query
    const batches = await Batch.find(filter)
      .populate('farmerId', 'name location trustScore')
      .populate('currentOwner', 'name role')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    // Get total count for pagination
    const totalCount = await Batch.countDocuments(filter);
    const totalPages = Math.ceil(totalCount / limitNum);

    res.json({
      success: true,
      data: {
        batches,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalCount,
          limit: limitNum,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1
        }
      }
    });

  } catch (error) {
    console.error('Error searching batches:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to search batches',
      error: error.message
    });
  }
};

module.exports = {
  createBatch,
  getBatch,
  getFarmerBatches,
  getOwnedBatches,
  getBatchHistory,
  searchBatches
};
