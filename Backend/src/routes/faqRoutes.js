const express = require('express');
const router = express.Router();
const {
  getFAQs, getFAQ, createFAQ, updateFAQ, deleteFAQ,
} = require('../controllers/faqController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(getFAQs)
  .post(protect, authorize('Super Admin', 'Admin', 'Editor', 'Content Manager'), createFAQ);

router.route('/:id')
  .get(getFAQ)
  .put(protect, authorize('Super Admin', 'Admin', 'Editor', 'Content Manager'), updateFAQ)
  .delete(protect, authorize('Super Admin', 'Admin'), deleteFAQ);

module.exports = router;
