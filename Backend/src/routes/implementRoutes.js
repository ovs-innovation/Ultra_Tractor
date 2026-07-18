const express = require('express');
const router = express.Router();
const {
  getImplements,
  getImplement,
  createImplement,
  updateImplement,
  deleteImplement,
} = require('../controllers/implementController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.route('/')
  .get(getImplements)
  .post(protect, authorize('Super Admin', 'Admin', 'Editor'), upload.single('thumbnail'), createImplement);

router.route('/:idOrSlug')
  .get(getImplement);

router.route('/:id')
  .put(protect, authorize('Super Admin', 'Admin', 'Editor'), upload.single('thumbnail'), updateImplement)
  .delete(protect, authorize('Super Admin', 'Admin', 'Editor'), deleteImplement);

module.exports = router;
