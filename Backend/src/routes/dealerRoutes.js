const express = require('express');
const router = express.Router();
const {
  getDealers,
  getDealer,
  createDealer,
  updateDealer,
  deleteDealer,
  addDealerReview,
} = require('../controllers/dealerController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(getDealers)
  .post(protect, authorize('Super Admin', 'Admin'), createDealer);

router.route('/:id')
  .get(getDealer)
  .put(protect, authorize('Super Admin', 'Admin'), updateDealer)
  .delete(protect, authorize('Super Admin', 'Admin'), deleteDealer);

router.post('/:id/reviews', protect, addDealerReview);

module.exports = router;
