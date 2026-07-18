const Testimonial = require('../models/Testimonial');
const { successResponse, errorResponse } = require('../utils/apiResponse');

// @desc    Get all testimonials
// @route   GET /api/testimonials
// @access  Public
exports.getTestimonials = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.featured === 'true') filter.featured = true;
    const testimonials = await Testimonial.find(filter).sort('-createdAt');
    return successResponse(res, 'Testimonials retrieved successfully', testimonials);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single testimonial
// @route   GET /api/testimonials/:id
// @access  Public
exports.getTestimonial = async (req, res, next) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) return errorResponse(res, 'Testimonial not found', 404);
    return successResponse(res, 'Testimonial retrieved successfully', testimonial);
  } catch (error) {
    next(error);
  }
};

// @desc    Create testimonial
// @route   POST /api/testimonials
// @access  Private (Admin, Super Admin, Editor)
exports.createTestimonial = async (req, res, next) => {
  try {
    const { name, designation, location, rating, message, featured, status } = req.body;
    let avatar = '';
    if (req.file) avatar = req.file.filename;
    const testimonial = await Testimonial.create({
      name, designation, location, rating, message, avatar, featured, status,
    });
    return successResponse(res, 'Testimonial created successfully', testimonial, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Update testimonial
// @route   PUT /api/testimonials/:id
// @access  Private
exports.updateTestimonial = async (req, res, next) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) return errorResponse(res, 'Testimonial not found', 404);
    const updateFields = { ...req.body };
    if (req.file) updateFields.avatar = req.file.filename;
    if (updateFields.featured !== undefined) {
      updateFields.featured = updateFields.featured === 'true' || updateFields.featured === true;
    }
    const updated = await Testimonial.findByIdAndUpdate(req.params.id, updateFields, {
      new: true, runValidators: true,
    });
    return successResponse(res, 'Testimonial updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete testimonial
// @route   DELETE /api/testimonials/:id
// @access  Private (Admin, Super Admin)
exports.deleteTestimonial = async (req, res, next) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id);
    if (!testimonial) return errorResponse(res, 'Testimonial not found', 404);
    await Testimonial.findByIdAndDelete(req.params.id);
    return successResponse(res, 'Testimonial deleted successfully');
  } catch (error) {
    next(error);
  }
};
