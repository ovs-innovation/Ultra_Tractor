const express = require('express');
const router = express.Router();
const {
  getCategories, getCategory, createCategory, updateCategory, deleteCategory,
} = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(getCategories)
  .post(protect, authorize('Super Admin', 'Admin', 'Editor'), createCategory);

router.route('/:id')
  .get(getCategory)
  .put(protect, authorize('Super Admin', 'Admin', 'Editor'), updateCategory)
  .delete(protect, authorize('Super Admin', 'Admin'), deleteCategory);

module.exports = router;
