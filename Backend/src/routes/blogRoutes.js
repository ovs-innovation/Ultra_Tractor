const express = require('express');
const router = express.Router();
const {
  getBlogs,
  getBlog,
  createBlog,
  updateBlog,
  deleteBlog,
} = require('../controllers/blogController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.route('/')
  .get(getBlogs)
  .post(protect, authorize('Super Admin', 'Admin', 'Editor', 'Content Manager'), upload.single('thumbnail'), createBlog);

router.route('/:idOrSlug')
  .get(getBlog);

router.route('/:id')
  .put(protect, authorize('Super Admin', 'Admin', 'Editor', 'Content Manager'), upload.single('thumbnail'), updateBlog)
  .delete(protect, authorize('Super Admin', 'Admin', 'Editor', 'Content Manager'), deleteBlog);

module.exports = router;
