const express = require('express');
const router = express.Router();
const {
  getTractors,
  getTractor,
  createTractor,
  updateTractor,
  duplicateTractor,
  softDeleteTractor,
  restoreTractor,
  deleteTractor,
  bulkPublish,
  bulkDelete,
  getSuggestions,
  compareTractors,
  toggleWishlist,
  addToRecentlyViewed,
  bulkImport,
  bulkExport,
} = require('../controllers/tractorController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Define specific routes first to avoid ID conflict
router.get('/search/suggestions', getSuggestions);
router.post('/compare', compareTractors);
router.post('/wishlist/:id', protect, toggleWishlist);
router.post('/recent/:id', protect, addToRecentlyViewed);

// Bulk actions
router.post('/bulk-publish', protect, authorize('Super Admin', 'Admin', 'Editor'), bulkPublish);
router.post('/bulk-delete', protect, authorize('Super Admin', 'Admin', 'Editor'), bulkDelete);
router.post('/bulk-import', protect, authorize('Super Admin', 'Admin'), bulkImport);
router.get('/bulk-export', protect, authorize('Super Admin', 'Admin'), bulkExport);

// Standard CRUD
const multiUpload = upload.fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'brochurePdf', maxCount: 1 },
  { name: 'gallery', maxCount: 10 },
]);

router.route('/')
  .get(getTractors)
  .post(protect, authorize('Super Admin', 'Admin', 'Editor'), multiUpload, createTractor);

router.route('/:idOrSlug')
  .get(getTractor);

router.route('/:id')
  .put(protect, authorize('Super Admin', 'Admin', 'Editor'), multiUpload, updateTractor)
  .delete(protect, authorize('Super Admin', 'Admin'), deleteTractor);

// CMS specific endpoints
router.post('/:id/duplicate', protect, authorize('Super Admin', 'Admin', 'Editor'), duplicateTractor);
router.delete('/:id/soft', protect, authorize('Super Admin', 'Admin', 'Editor'), softDeleteTractor);
router.post('/:id/restore', protect, authorize('Super Admin', 'Admin', 'Editor'), restoreTractor);

module.exports = router;
