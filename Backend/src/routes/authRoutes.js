const express = require('express');
const router = express.Router();
const {
  signup,
  login,
  logout,
  getProfile,
  updateProfile,
  deleteAccount,
  forgotPassword,
  resetPassword,
  changePassword,
  getAllUsers,
  updateUserRoleAndStatus,
  deleteUser,
} = require('../controllers/authController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public Auth routes
router.post('/signup', signup);
router.post('/login', login);
router.get('/logout', logout);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

// Protected Profile routes
router.route('/profile')
  .get(protect, getProfile)
  .put(protect, upload.single('profileImage'), updateProfile)
  .delete(protect, deleteAccount);

router.put('/change-password', protect, changePassword);

// Admin-only User management routes
router.route('/users')
  .get(protect, authorize('Super Admin', 'Admin'), getAllUsers);

router.route('/users/:id')
  .put(protect, authorize('Super Admin', 'Admin'), updateUserRoleAndStatus)
  .delete(protect, authorize('Super Admin', 'Admin'), deleteUser);

module.exports = router;
