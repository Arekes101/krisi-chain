/**
 * Transaction Controller - Handles ownership transfers and transactions
 */
const { Transaction, Batch, User } = require('../models');
const blockchainService = require('../services/blockchainService');
const { generateTransactionHash } = require('../utils/hashUtil');
const { getCoordinates } = require('../utils/geocode');

/**
 * Create a transaction request (buyer wants to buy from seller)
 * POST /api/transaction/request
 */
const createTransactionRequest = async (req, res) => {
  try {
    const {
      batchId,
      buyerId,
      price,
      quantity,
      location,
      coordinates,
      transportType,
      storageCondition,
      qualityGrade,
      buyerMessage
    } = req.body;

    // Validate required fields
    if (!batchId || !buyerId || !price || !quantity || !location) {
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

    // Check if batch is active
    if (batch.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'This batch is not available for transaction'
      });
    }

    // The current owner is the SELLER
    const sellerId = batch.currentOwner.toString();
    const buyerIdStr = buyerId.toString();
    
    // Don't allow buying from yourself
    if (sellerId === buyerIdStr) {
      return res.status(400).json({
        success: false,
        message: 'You already own this batch. You cannot buy your own produce.'
      });
    }

    // Get seller and buyer details
    const seller = await User.findById(sellerId);
    const buyer = await User.findById(buyerId);

    if (!seller || !buyer) {
      return res.status(404).json({
        success: false,
        message: 'Seller or buyer not found'
      });
    }

    // Generate unique transaction ID
    const txId = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;

    // Get coordinates
    let transactionCoordinates;
    if (coordinates && coordinates.latitude && coordinates.longitude) {
      transactionCoordinates = {
        latitude: coordinates.latitude,
        longitude: coordinates.longitude
      };
    } else {
      transactionCoordinates = getCoordinates(location);
    }

    // Create transaction request (status: pending)
    const transaction = new Transaction({
      txId,
      batchId,
      sellerId,
      sellerWallet: seller.walletAddress,
      buyerId,
      buyerWallet: buyer.walletAddress,
      price,
      quantity,
      location,
      coordinates: transactionCoordinates,
      transportType: transportType || 'truck',
      storageCondition: storageCondition || 'normal',
      qualityGrade: qualityGrade || 3,
      status: 'pending',
      buyerMessage: buyerMessage || '',
      txHash: generateTransactionHash({ txId, batchId, sellerId, buyerId, price })
    });

    await transaction.save();

    res.status(201).json({
      success: true,
      message: 'Transaction request sent successfully! Waiting for seller approval.',
      data: {
        transaction,
        seller: {
          name: seller.name,
          phone: seller.phone
        },
        buyer: {
          name: buyer.name,
          phone: buyer.phone
        }
      }
    });

  } catch (error) {
    console.error('Error creating transaction request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create transaction request',
      error: error.message
    });
  }
};

/**
 * Get pending transaction requests for a seller (their batches)
 * GET /api/transaction/requests/seller/:sellerId
 */
const getSellerRequests = async (req, res) => {
  try {
    const { sellerId } = req.params;

    const pendingRequests = await Transaction.find({ 
      sellerId,
      status: 'pending'
    })
    .populate('buyerId', 'name phone role location')
    .populate('batchId', 'cropType quantity farmLocation')
    .sort({ timestamp: -1 });

    res.json({
      success: true,
      data: pendingRequests
    });

  } catch (error) {
    console.error('Error fetching seller requests:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch requests',
      error: error.message
    });
  }
};

/**
 * Get transaction requests made by a buyer
 * GET /api/transaction/requests/buyer/:buyerId
 */
const getBuyerRequests = async (req, res) => {
  try {
    const { buyerId } = req.params;

    const buyerRequests = await Transaction.find({ 
      buyerId,
      status: 'pending'
    })
    .populate('sellerId', 'name phone role location')
    .populate('batchId', 'cropType quantity farmLocation')
    .sort({ timestamp: -1 });

    res.json({
      success: true,
      data: buyerRequests
    });

  } catch (error) {
    console.error('Error fetching buyer requests:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch requests',
      error: error.message
    });
  }
};

/**
 * Accept or reject a transaction request
 * POST /api/transaction/respond
 */
const respondToRequest = async (req, res) => {
  try {
    const { 
      transactionId, 
      sellerId, 
      action, // 'accept' or 'reject'
      sellerMessage 
    } = req.body;

    if (!transactionId || !sellerId || !action) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    if (!['accept', 'reject'].includes(action)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid action. Use "accept" or "reject"'
      });
    }

    // Find the transaction
    const transaction = await Transaction.findById(transactionId);
    
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    // Verify the seller is the one responding
    if (transaction.sellerId.toString() !== sellerId) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to respond to this request'
      });
    }

    // Check if already processed
    if (transaction.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `This request has already been ${transaction.status}`
      });
    }

    // Get batch details
    const batch = await Batch.findOne({ batchId: transaction.batchId });
    if (!batch) {
      return res.status(404).json({
        success: false,
        message: 'Batch not found'
      });
    }

    if (action === 'reject') {
      // Reject the request
      transaction.status = 'rejected';
      transaction.sellerMessage = sellerMessage || 'Request declined by seller';
      transaction.acceptedAt = new Date();
      await transaction.save();

      return res.json({
        success: true,
        message: 'Transaction request rejected',
        data: { transaction }
      });
    }

    // Accept the request - create the actual transaction
    transaction.status = 'accepted';
    transaction.sellerMessage = sellerMessage || 'Request accepted by seller';
    transaction.acceptedAt = new Date();
    await transaction.save();

    // Update batch ownership
    batch.currentOwner = transaction.buyerId;
    batch.currentOwnerWallet = transaction.buyerWallet;
    await batch.save();

    // Try to record on blockchain
    try {
      const blockchainTx = await blockchainService.transferOwnershipOnChain(
        transaction.batchId,
        transaction.buyerWallet,
        transaction.price,
        transaction.quantity,
        transaction.location
      );

      if (blockchainTx) {
        transaction.txHash = blockchainTx.txHash;
        transaction.blockNumber = blockchainTx.blockNumber.toString();
        transaction.status = 'completed';
        await transaction.save();
      }
    } catch (blockchainError) {
      console.warn('Blockchain transaction failed:', blockchainError.message);
    }

    res.json({
      success: true,
      message: 'Transaction request accepted! Deal completed.',
      data: {
        transaction,
        batch: {
          batchId: batch.batchId,
          newOwner: batch.currentOwner
        }
      }
    });

  } catch (error) {
    console.error('Error responding to request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to respond to request',
      error: error.message
    });
  }
};

/**
 * Legacy: Add a new transaction (transfer ownership) - kept for backward compatibility
 * POST /api/transaction/add
 */
const addTransaction = async (req, res) => {
  try {
    const {
      batchId,
      buyerId,
      price,
      quantity,
      location,
      coordinates,
      transportType,
      storageCondition,
      qualityGrade
    } = req.body;

    // Validate required fields
    if (!batchId || !buyerId || !price || !quantity || !location) {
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

    // The current owner is the SELLER
    const sellerId = batch.currentOwner.toString();
    
    // Get seller and buyer details
    const seller = await User.findById(sellerId);
    const buyer = await User.findById(buyerId);

    if (!seller || !buyer) {
      return res.status(404).json({
        success: false,
        message: 'Seller or buyer not found'
      });
    }

    // Generate unique transaction ID
    const txId = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;

    // Get coordinates
    let transactionCoordinates;
    if (coordinates && coordinates.latitude && coordinates.longitude) {
      transactionCoordinates = {
        latitude: coordinates.latitude,
        longitude: coordinates.longitude
      };
    } else {
      transactionCoordinates = getCoordinates(location);
    }

    // Create transaction (directly completed for backward compatibility)
    const transaction = new Transaction({
      txId,
      batchId,
      sellerId,
      sellerWallet: seller.walletAddress,
      buyerId,
      buyerWallet: buyer.walletAddress,
      price,
      quantity,
      location,
      coordinates: transactionCoordinates,
      transportType: transportType || 'truck',
      storageCondition: storageCondition || 'normal',
      qualityGrade: qualityGrade || 3,
      status: 'completed',
      acceptedAt: new Date(),
      txHash: generateTransactionHash({ txId, batchId, sellerId, buyerId, price })
    });

    await transaction.save();

    // Update batch ownership
    batch.currentOwner = buyerId;
    batch.currentOwnerWallet = buyer.walletAddress;
    await batch.save();

    // Try to record on blockchain
    try {
      const blockchainTx = await blockchainService.transferOwnershipOnChain(
        batchId,
        buyer.walletAddress,
        price,
        quantity,
        location
      );

      if (blockchainTx) {
        transaction.txHash = blockchainTx.txHash;
        transaction.blockNumber = blockchainTx.blockNumber.toString();
        await transaction.save();
      }
    } catch (blockchainError) {
      console.warn('Blockchain transaction failed:', blockchainError.message);
    }

    res.status(201).json({
      success: true,
      message: 'Transaction added successfully',
      data: { transaction }
    });

  } catch (error) {
    console.error('Error adding transaction:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add transaction',
      error: error.message
    });
  }
};

/**
 * Get transactions by user (as seller or buyer)
 * GET /api/transaction/user/:userId
 */
const getUserTransactions = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.query;

    let query = {};
    if (role === 'seller') {
      query.sellerId = userId;
    } else if (role === 'buyer') {
      query.buyerId = userId;
    } else {
      query.$or = [{ sellerId: userId }, { buyerId: userId }];
    }

    const transactions = await Transaction.find(query)
      .populate('sellerId buyerId', 'name role location')
      .populate('batchId', 'cropType batchId')
      .sort({ timestamp: -1 });

    res.json({
      success: true,
      data: transactions
    });

  } catch (error) {
    console.error('Error fetching user transactions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transactions',
      error: error.message
    });
  }
};

module.exports = {
  createTransactionRequest,
  getSellerRequests,
  getBuyerRequests,
  respondToRequest,
  addTransaction,
  getUserTransactions
};