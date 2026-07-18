const Enquiry = require('../models/Enquiry');
const { successResponse, errorResponse } = require('../utils/apiResponse');

// @desc    Submit new enquiry
// @route   POST /api/enquiries
// @access  Public
exports.createEnquiry = async (req, res, next) => {
  try {
    const { type, name, phone, email, state, district, message, referenceId, referenceType } = req.body;

    // Required fields check
    if (!type || !name || !phone) {
      return errorResponse(res, 'Enquiry type, name, and phone are required fields', 400);
    }

    // Phone format validation (simple 10-digit check)
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(phone.replace(/\s+/g, ''))) {
      return errorResponse(res, 'Please provide a valid 10-digit mobile number', 400);
    }

    // Email format validation (optional, but if provided must be valid)
    if (email) {
      const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
      if (!emailRegex.test(email)) {
        return errorResponse(res, 'Please enter a valid email address', 400);
      }
    }

    // Duplicate spam prevention: check if same phone, same type, same referenceId within last 2 minutes
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
    const duplicateQuery = {
      phone,
      type,
      createdAt: { $gte: twoMinutesAgo }
    };
    if (referenceId) {
      duplicateQuery.referenceId = referenceId;
    }

    const existingEnquiry = await Enquiry.findOne(duplicateQuery);
    if (existingEnquiry) {
      return errorResponse(res, 'A duplicate enquiry was recently submitted. Please wait a moment before sending another request.', 429);
    }

    const data = {
      type,
      name,
      phone,
      email,
      state,
      district,
      message,
    };

    if (req.user) {
      data.user = req.user.id;
    }

    if (referenceId) {
      data.referenceId = referenceId;
      data.referenceType = referenceType || 'General';
    }

    const enquiry = await Enquiry.create(data);
    return successResponse(res, 'Enquiry submitted successfully. We will contact you soon!', enquiry, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all enquiries
// @route   GET /api/enquiries
// @access  Private (Sales Executive, Editor, Admin, Super Admin)
exports.getEnquiries = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.type) filter.type = req.query.type;

    const enquiries = await Enquiry.find(filter)
      .populate('user', 'name email phone')
      .populate({
        path: 'referenceId',
        select: 'modelName name dealerName price thumbnail' // Fetch identifiers depending on ref type
      })
      .sort('-createdAt');

    return successResponse(res, 'Enquiries retrieved successfully', enquiries);
  } catch (error) {
    next(error);
  }
};

// @desc    Update enquiry status and notes
// @route   PUT /api/enquiries/:id
// @access  Private (Sales Executive, Admin, Super Admin)
exports.updateEnquiry = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const enquiry = await Enquiry.findById(req.params.id);

    if (!enquiry) {
      return errorResponse(res, 'Enquiry not found', 404);
    }

    if (status) enquiry.status = status;
    if (notes !== undefined) enquiry.notes = notes;

    await enquiry.save();
    return successResponse(res, 'Enquiry updated successfully', enquiry);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete enquiry
// @route   DELETE /api/enquiries/:id
// @access  Private (Admin, Super Admin)
exports.deleteEnquiry = async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) {
      return errorResponse(res, 'Enquiry not found', 404);
    }

    await Enquiry.findByIdAndDelete(req.params.id);
    return successResponse(res, 'Enquiry deleted successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's enquiries
// @route   GET /api/enquiries/my
// @access  Private
exports.getMyEnquiries = async (req, res, next) => {
  try {
    const enquiries = await Enquiry.find({ user: req.user.id })
      .populate({
        path: 'referenceId',
        select: 'modelName name dealerName price thumbnail'
      })
      .sort('-createdAt');

    return successResponse(res, 'My enquiries retrieved successfully', enquiries);
  } catch (error) {
    next(error);
  }
};
