const express = require('express');
const router = express.Router();
const {
  getHarvesters,
  getHarvester,
  createHarvester,
  updateHarvester,
  deleteHarvester,
} = require('../controllers/harvesterController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.route('/')
  .get(getHarvesters)
  .post(protect, authorize('Super Admin', 'Admin', 'Editor'), upload.single('thumbnail'), createHarvester);

router.route('/:idOrSlug')
  .get(getHarvester);

router.route('/:id')
  .put(protect, authorize('Super Admin', 'Admin', 'Editor'), upload.single('thumbnail'), updateHarvester)
  .delete(protect, authorize('Super Admin', 'Admin', 'Editor'), deleteHarvester);

module.exports = router;
