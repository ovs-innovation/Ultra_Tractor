const Banner = require('../models/Banner');
const { successResponse, errorResponse } = require('../utils/apiResponse');

exports.getBanners = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.active !== undefined) {
      filter.active = req.query.active === 'true';
    }
    if (req.query.position) {
      filter.position = req.query.position;
    }

    const banners = await Banner.find(filter).sort('-createdAt');
    return successResponse(res, 'Banners retrieved successfully', banners);
  } catch (error) {
    next(error);
  }
};

exports.getBanner = async (req, res, next) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return errorResponse(res, 'Banner not found', 404);
    }
    return successResponse(res, 'Banner retrieved successfully', banner);
  } catch (error) {
    next(error);
  }
};

exports.createBanner = async (req, res, next) => {
  try {
    const data = { ...req.body };
    if (req.file) {
      data.image = req.file.filename;
    }

    if (data.active !== undefined) {
      data.active = data.active === 'true' || data.active === true;
    }

    const banner = await Banner.create(data);
    return successResponse(res, 'Banner created successfully', banner, 201);
  } catch (error) {
    next(error);
  }
};

exports.updateBanner = async (req, res, next) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return errorResponse(res, 'Banner not found', 404);
    }

    const data = { ...req.body };
    if (req.file) {
      data.image = req.file.filename;
    }

    if (data.active !== undefined) {
      data.active = data.active === 'true' || data.active === true;
    }

    const updated = await Banner.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });

    return successResponse(res, 'Banner updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

exports.deleteBanner = async (req, res, next) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return errorResponse(res, 'Banner not found', 404);
    }

    await Banner.findByIdAndDelete(req.params.id);
    return successResponse(res, 'Banner deleted successfully');
  } catch (error) {
    next(error);
  }
};
