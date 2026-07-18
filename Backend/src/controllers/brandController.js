const Brand = require('../models/Brand');
const { successResponse, errorResponse } = require('../utils/apiResponse');

// @desc    Get all brands
// @route   GET /api/brands
// @access  Public
exports.getBrands = async (req, res, next) => {
  try {
    const filter = {};
    // If not admin, only show Published
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const brands = await Brand.find(filter).sort('order name');
    return successResponse(res, 'Brands retrieved successfully', brands);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single brand by id or slug
// @route   GET /api/brands/:idOrSlug
// @access  Public
exports.getBrand = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    let brand;
    
    if (idOrSlug.match(/^[0-9a-fA-F]{24}$/)) {
      brand = await Brand.findById(idOrSlug);
    } else {
      brand = await Brand.findOne({ slug: idOrSlug });
    }

    if (!brand) {
      return errorResponse(res, 'Brand not found', 404);
    }

    return successResponse(res, 'Brand retrieved successfully', brand);
  } catch (error) {
    next(error);
  }
};

// @desc    Create brand
// @route   POST /api/brands
// @access  Private (Editor, Admin, Super Admin)
exports.createBrand = async (req, res, next) => {
  try {
    const { name, description, isPopular, order, status } = req.body;
    
    // Check if brand already exists
    const existing = await Brand.findOne({ name });
    if (existing) {
      return errorResponse(res, 'Brand already exists with this name', 400);
    }

    let logo = '';
    if (req.file) {
      logo = req.file.filename;
    }

    const brand = await Brand.create({
      name,
      description,
      isPopular: isPopular === 'true' || isPopular === true,
      order: Number(order) || 0,
      status: status || 'Published',
      logo,
    });

    return successResponse(res, 'Brand created successfully', brand, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Update brand
// @route   PUT /api/brands/:id
// @access  Private (Editor, Admin, Super Admin)
exports.updateBrand = async (req, res, next) => {
  try {
    const brand = await Brand.findById(req.params.id);
    if (!brand) {
      return errorResponse(res, 'Brand not found', 404);
    }

    const updateFields = { ...req.body };
    if (req.file) {
      updateFields.logo = req.file.filename;
    }

    if (updateFields.isPopular !== undefined) {
      updateFields.isPopular = updateFields.isPopular === 'true' || updateFields.isPopular === true;
    }

    const updatedBrand = await Brand.findByIdAndUpdate(req.params.id, updateFields, {
      new: true,
      runValidators: true,
    });

    return successResponse(res, 'Brand updated successfully', updatedBrand);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete brand
// @route   DELETE /api/brands/:id
// @access  Private (Admin, Super Admin)
exports.deleteBrand = async (req, res, next) => {
  try {
    const brand = await Brand.findById(req.params.id);
    if (!brand) {
      return errorResponse(res, 'Brand not found', 404);
    }

    await Brand.findByIdAndDelete(req.params.id);
    return successResponse(res, 'Brand deleted successfully');
  } catch (error) {
    next(error);
  }
};
