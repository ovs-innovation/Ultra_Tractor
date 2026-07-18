const Implement = require('../models/Implement');
const { successResponse, errorResponse } = require('../utils/apiResponse');

exports.getImplements = async (req, res, next) => {
  try {
    const filter = { isDeleted: false };
    if (req.query.type) filter.type = req.query.type;
    if (req.query.brand) filter.brand = new RegExp(req.query.brand, 'i');
    if (req.query.status) filter.status = req.query.status;

    const implementsList = await Implement.find(filter).sort('-createdAt');
    return successResponse(res, 'Implements retrieved successfully', implementsList);
  } catch (error) {
    next(error);
  }
};

exports.getImplement = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    let implement;

    if (idOrSlug.match(/^[0-9a-fA-F]{24}$/)) {
      implement = await Implement.findById(idOrSlug);
    } else {
      implement = await Implement.findOne({ slug: idOrSlug, isDeleted: false });
    }

    if (!implement) {
      return errorResponse(res, 'Implement not found', 404);
    }

    return successResponse(res, 'Implement retrieved successfully', implement);
  } catch (error) {
    next(error);
  }
};

exports.createImplement = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (req.file) {
      data.thumbnail = req.file.filename;
    }

    if (typeof data.specifications === 'string') {
      try {
        data.specifications = JSON.parse(data.specifications);
      } catch (e) {
        data.specifications = {};
      }
    }

    const newImplement = await Implement.create(data);
    return successResponse(res, 'Implement created successfully', newImplement, 201);
  } catch (error) {
    next(error);
  }
};

exports.updateImplement = async (req, res, next) => {
  try {
    const implement = await Implement.findById(req.params.id);
    if (!implement) {
      return errorResponse(res, 'Implement not found', 404);
    }

    const data = { ...req.body };
    if (req.file) {
      data.thumbnail = req.file.filename;
    }

    if (typeof data.specifications === 'string') {
      try {
        data.specifications = JSON.parse(data.specifications);
      } catch (e) {
        // Leave untouched
      }
    }

    const updated = await Implement.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });

    return successResponse(res, 'Implement updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

exports.deleteImplement = async (req, res, next) => {
  try {
    const implement = await Implement.findById(req.params.id);
    if (!implement) {
      return errorResponse(res, 'Implement not found', 404);
    }

    // Soft delete
    implement.isDeleted = true;
    await implement.save();

    return successResponse(res, 'Implement deleted successfully');
  } catch (error) {
    next(error);
  }
};
