/**
 * User Controller - Handles user registration and authentication
 */
const { User } = require('../models');
const jwt = require('jsonwebtoken');

/**
 * Register a new user
 * POST /api/user/register
 */
const registerUser = async (req, res) => {
  try {
    const { name, phone, role, walletAddress, location } = req.body;

    // Validate required fields
    if (!name || !phone || !role || !walletAddress || !location) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    // Validate wallet address format
    const walletRegex = /^0x[a-fA-F0-9]{40}$/;
    if (!walletRegex.test(walletAddress)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid wallet address format'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ phone }, { walletAddress: walletAddress.toLowerCase() }] });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'User with this phone or wallet already exists'
      });
    }

    // Create new user
    const user = new User({
      name,
      phone,
      role,
      walletAddress: walletAddress.toLowerCase(),
      location,
      trustScore: 100
    });

    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'krishichainsecret',
      { expiresIn: '24h' }
    );

    // Set JWT as httpOnly cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: {
          id: user._id,
          name: user.name,
          phone: user.phone,
          role: user.role,
          walletAddress: user.walletAddress,
          location: user.location,
          trustScore: user.trustScore
        }
      }
    });

  } catch (error) {
    console.error('Error registering user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to register user',
      error: error.message
    });
  }
};

/**
 * Login user
 * POST /api/user/login
 */
const loginUser = async (req, res) => {
  try {
    const { phone, walletAddress } = req.body;

    if (!phone && !walletAddress) {
      return res.status(400).json({
        success: false,
        message: 'Phone or wallet address required'
      });
    }

    // Validate wallet address format if provided
    if (walletAddress) {
      const walletRegex = /^0x[a-fA-F0-9]{40}$/;
      if (!walletRegex.test(walletAddress)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid wallet address format'
        });
      }
    }

    // Find user
    const query = phone ? { phone } : { walletAddress: walletAddress.toLowerCase() };
    const user = await User.findOne(query);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'krishichainsecret',
      { expiresIn: '24h' }
    );

    // Set JWT as httpOnly cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 hours
    });

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          name: user.name,
          phone: user.phone,
          role: user.role,
          walletAddress: user.walletAddress,
          location: user.location,
          trustScore: user.trustScore
        }
      }
    });

  } catch (error) {
    console.error('Error logging in:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to login',
      error: error.message
    });
  }
};

/**
 * Get user by ID
 * GET /api/user/:id
 */
const getUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });

  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user',
      error: error.message
    });
  }
};

/**
 * Get all users by role
 * GET /api/user/role/:role
 */
const getUsersByRole = async (req, res) => {
  try {
    const { role } = req.params;

    const users = await User.find({ role })
      .select('name phone location trustScore walletAddress');

    res.json({
      success: true,
      data: users
    });

  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: error.message
    });
  }
};

/**
 * Get all users
 * GET /api/user/all
 */
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('name phone role location trustScore walletAddress')
      .sort({ role: 1, name: 1 });

    // Group by role
    const grouped = {
      farmers: users.filter(u => u.role === 'farmer'),
      traders: users.filter(u => u.role === 'trader'),
      retailers: users.filter(u => u.role === 'retailer')
    };

    res.json({
      success: true,
      data: {
        all: users,
        grouped
      }
    });

  } catch (error) {
    console.error('Error fetching all users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: error.message
    });
  }
};

/**
 * Get current authenticated user
 * GET /api/user/me
 */
const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        walletAddress: user.walletAddress,
        location: user.location,
        trustScore: user.trustScore
      }
    });

  } catch (error) {
    console.error('Error fetching current user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user',
      error: error.message
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUser,
  getUsersByRole,
  getAllUsers,
  getCurrentUser
};
