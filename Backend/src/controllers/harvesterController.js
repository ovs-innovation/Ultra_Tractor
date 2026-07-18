const Harvester = require('../models/Harvester');
const { successResponse, errorResponse } = require('../utils/apiResponse');

exports.getHarvesters = async (req, res, next) => {
  try {
    const filter = { isDeleted: false };
    if (req.query.type) filter.type = req.query.type;
    if (req.query.brand) filter.brand = new RegExp(req.query.brand, 'i');
    if (req.query.status) filter.status = req.query.status;

    const harvesters = await Harvester.find(filter).sort('-createdAt');
    return successResponse(res, 'Harvesters retrieved successfully', harvesters);
  } catch (error) {
    next(error);
  }
};

exports.getHarvester = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    let harvester;

    if (idOrSlug.match(/^[0-9a-fA-F]{24}$/)) {
      harvester = await Harvester.findById(idOrSlug);
    } else {
      harvester = await Harvester.findOne({ slug: idOrSlug, isDeleted: false });
    }

    if (!harvester) {
      return errorResponse(res, 'Harvester not found', 404);
    }

    return successResponse(res, 'Harvester retrieved successfully', harvester);
  } catch (error) {
    next(error);
  }
};

exports.createHarvester = async (req, res, next) => {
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

    const newHarvester = await Harvester.create(data);
    return successResponse(res, 'Harvester created successfully', newHarvester, 201);
  } catch (error) {
    next(error);
  }
};

exports.updateHarvester = async (req, res, next) => {
  try {
    const harvester = await Harvester.findById(req.params.id);
    if (!harvester) {
      return errorResponse(res, 'Harvester not found', 404);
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

    const updated = await Harvester.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });

    return successResponse(res, 'Harvester updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

exports.deleteHarvester = async (req, res, next) => {
  try {
    const harvester = await Harvester.findById(req.params.id);
    if (!harvester) {
      return errorResponse(res, 'Harvester not found', 404);
    }

    harvester.isDeleted = true;
    await harvester.save();

    return successResponse(res, 'Harvester deleted successfully');
  } catch (error) {
    next(error);
  }
};
