const express = require('express');
const router = express.Router();
const {
  getBrands,
  getBrand,
  createBrand,
  updateBrand,
  deleteBrand,
} = require('../controllers/brandController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.route('/')
  .get(getBrands)
  .post(protect, authorize('Super Admin', 'Admin', 'Editor'), upload.single('logo'), createBrand);

router.route('/:idOrSlug')
  .get(getBrand);

router.route('/:id')
  .put(protect, authorize('Super Admin', 'Admin', 'Editor'), upload.single('logo'), updateBrand)
  .delete(protect, authorize('Super Admin', 'Admin'), deleteBrand);

module.exports = router;
