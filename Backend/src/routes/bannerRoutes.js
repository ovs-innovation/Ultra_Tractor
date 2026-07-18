const express = require('express');
const router = express.Router();
const {
  getBanners,
  getBanner,
  createBanner,
  updateBanner,
  deleteBanner,
} = require('../controllers/bannerController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.route('/')
  .get(getBanners)
  .post(protect, authorize('Super Admin', 'Admin'), upload.single('image'), createBanner);

router.route('/:id')
  .get(getBanner)
  .put(protect, authorize('Super Admin', 'Admin'), upload.single('image'), updateBanner)
  .delete(protect, authorize('Super Admin', 'Admin'), deleteBanner);

module.exports = router;
