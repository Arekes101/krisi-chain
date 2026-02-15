/**
 * Transaction Routes
 */
const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');

// POST /api/transaction/request - Create a transaction request (buyer wants to buy)
router.post('/request', transactionController.createTransactionRequest);

// GET /api/transaction/requests/seller/:sellerId - Get pending requests for a seller
router.get('/requests/seller/:sellerId', transactionController.getSellerRequests);

// GET /api/transaction/requests/buyer/:buyerId - Get requests made by a buyer
router.get('/requests/buyer/:buyerId', transactionController.getBuyerRequests);

// POST /api/transaction/respond - Accept or reject a transaction request
router.post('/respond', transactionController.respondToRequest);

// POST /api/transaction/add - Legacy: Add transaction directly (backward compatibility)
router.post('/add', transactionController.addTransaction);

// GET /api/transaction/user/:userId - Get user's transactions
router.get('/user/:userId', transactionController.getUserTransactions);

module.exports = router;