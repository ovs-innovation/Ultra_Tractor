const Category = require('../models/Category');
const { successResponse, errorResponse } = require('../utils/apiResponse');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
exports.getCategories = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.type) filter.type = req.query.type;
    const categories = await Category.find(filter).sort('sortOrder name');
    return successResponse(res, 'Categories retrieved successfully', categories);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single category
// @route   GET /api/categories/:id
// @access  Public
exports.getCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return errorResponse(res, 'Category not found', 404);
    return successResponse(res, 'Category retrieved successfully', category);
  } catch (error) {
    next(error);
  }
};

// @desc    Create category
// @route   POST /api/categories
// @access  Private (Admin, Super Admin, Editor)
exports.createCategory = async (req, res, next) => {
  try {
    const { name, type, sortOrder, status } = req.body;
    const existing = await Category.findOne({ name });
    if (existing) return errorResponse(res, 'Category with this name already exists', 400);
    const category = await Category.create({ name, type, sortOrder, status });
    return successResponse(res, 'Category created successfully', category, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Update category
// @route   PUT /api/categories/:id
// @access  Private (Admin, Super Admin, Editor)
exports.updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return errorResponse(res, 'Category not found', 404);
    const updated = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    return successResponse(res, 'Category updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Private (Admin, Super Admin)
exports.deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return errorResponse(res, 'Category not found', 404);
    await Category.findByIdAndDelete(req.params.id);
    return successResponse(res, 'Category deleted successfully');
  } catch (error) {
    next(error);
  }
};
