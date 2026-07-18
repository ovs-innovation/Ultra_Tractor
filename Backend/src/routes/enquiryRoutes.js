const express = require('express');
const router = express.Router();
const {
  createEnquiry,
  getEnquiries,
  getMyEnquiries,
  updateEnquiry,
  deleteEnquiry,
} = require('../controllers/enquiryController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Custom optional authentication check to populate req.user if available
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const optionalProtect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'ultra_tractor_secret_key_987654321');
      req.user = await User.findById(decoded.id);
    } catch (error) {
      // Continue without user context
    }
  }
  next();
};

router.route('/')
  .post(optionalProtect, createEnquiry)
  .get(protect, authorize('Super Admin', 'Admin', 'Editor', 'Sales Executive'), getEnquiries);

router.get('/my', protect, getMyEnquiries);

router.route('/:id')
  .put(protect, authorize('Super Admin', 'Admin', 'Sales Executive'), updateEnquiry)
  .delete(protect, authorize('Super Admin', 'Admin'), deleteEnquiry);

module.exports = router;
