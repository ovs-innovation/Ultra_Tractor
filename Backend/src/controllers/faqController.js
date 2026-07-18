const FAQ = require('../models/FAQ');
const { successResponse, errorResponse } = require('../utils/apiResponse');

// @desc    Get all FAQs
// @route   GET /api/faqs
// @access  Public
exports.getFAQs = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.category) filter.category = req.query.category;
    const faqs = await FAQ.find(filter).sort('sortOrder createdAt');
    return successResponse(res, 'FAQs retrieved successfully', faqs);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single FAQ
// @route   GET /api/faqs/:id
// @access  Public
exports.getFAQ = async (req, res, next) => {
  try {
    const faq = await FAQ.findById(req.params.id);
    if (!faq) return errorResponse(res, 'FAQ not found', 404);
    return successResponse(res, 'FAQ retrieved successfully', faq);
  } catch (error) {
    next(error);
  }
};

// @desc    Create FAQ
// @route   POST /api/faqs
// @access  Private (Admin, Super Admin, Editor, Content Manager)
exports.createFAQ = async (req, res, next) => {
  try {
    const { question, answer, category, sortOrder, status } = req.body;
    const faq = await FAQ.create({ question, answer, category, sortOrder, status });
    return successResponse(res, 'FAQ created successfully', faq, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Update FAQ
// @route   PUT /api/faqs/:id
// @access  Private
exports.updateFAQ = async (req, res, next) => {
  try {
    const faq = await FAQ.findById(req.params.id);
    if (!faq) return errorResponse(res, 'FAQ not found', 404);
    const updated = await FAQ.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    return successResponse(res, 'FAQ updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete FAQ
// @route   DELETE /api/faqs/:id
// @access  Private (Admin, Super Admin)
exports.deleteFAQ = async (req, res, next) => {
  try {
    const faq = await FAQ.findById(req.params.id);
    if (!faq) return errorResponse(res, 'FAQ not found', 404);
    await FAQ.findByIdAndDelete(req.params.id);
    return successResponse(res, 'FAQ deleted successfully');
  } catch (error) {
    next(error);
  }
};
