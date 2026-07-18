const express = require('express');
const router = express.Router();
const {
  getTestimonials, getTestimonial, createTestimonial, updateTestimonial, deleteTestimonial,
} = require('../controllers/testimonialController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.route('/')
  .get(getTestimonials)
  .post(protect, authorize('Super Admin', 'Admin', 'Editor'), upload.single('avatar'), createTestimonial);

router.route('/:id')
  .get(getTestimonial)
  .put(protect, authorize('Super Admin', 'Admin', 'Editor'), upload.single('avatar'), updateTestimonial)
  .delete(protect, authorize('Super Admin', 'Admin'), deleteTestimonial);

module.exports = router;
