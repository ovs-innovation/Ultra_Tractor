const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/stats', protect, authorize('Super Admin', 'Admin', 'Editor', 'Sales Executive', 'Content Manager'), getDashboardStats);

module.exports = router;
