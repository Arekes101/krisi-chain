/**
 * Batch Routes
 */
const express = require('express');
const router = express.Router();
const multer = require('multer');
const batchController = require('../controllers/batchController');
const { uploadToIPFS } = require('../services/ipfsService');

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept only images
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// POST /api/batch/create - Create a new batch
router.post('/create', batchController.createBatch);

// POST /api/batch/upload-image - Upload batch image to IPFS
router.post('/upload-image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
    }

    const result = await uploadToIPFS(req.file.buffer, req.file.originalname);

    res.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Image upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload image',
      error: error.message
    });
  }
});

// GET /api/batch/search - Search and filter batches (MUST be before /:id routes)
router.get('/search', batchController.searchBatches);

// GET /api/batch/farmer/:farmerId - Get all batches for a farmer
router.get('/farmer/:farmerId', batchController.getFarmerBatches);

// GET /api/batch/owner/:userId - Get all batches owned by a user (trader/retailer)
router.get('/owner/:userId', batchController.getOwnedBatches);

// GET /api/batch/:id/history - Get complete batch history with verification
router.get('/:id/history', batchController.getBatchHistory);

// GET /api/batch/:id - Get batch details (MUST be last)
router.get('/:id', batchController.getBatch);

module.exports = router;
