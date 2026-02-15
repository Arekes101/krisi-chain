/**
 * User Routes
 */
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');

// POST /api/user/register - Register a new user
router.post('/register', userController.registerUser);

// POST /api/user/login - Login user
router.post('/login', userController.loginUser);

// POST /api/user/logout - Logout user (clear cookie)
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

// GET /api/user/me - Get current user (protected)
router.get('/me', authenticate, userController.getCurrentUser);

// GET /api/user/all - Get all users
router.get('/all', userController.getAllUsers);

// GET /api/user/role/:role - Get users by role
router.get('/role/:role', userController.getUsersByRole);

// GET /api/user/:id - Get user by ID
router.get('/:id', userController.getUser);

module.exports = router;
