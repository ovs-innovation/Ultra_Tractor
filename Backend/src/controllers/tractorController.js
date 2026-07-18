const Tractor = require('../models/Tractor');
const User = require('../models/User');
const { successResponse, errorResponse } = require('../utils/apiResponse');

// @desc    Get all tractors with filters, sorting & pagination
// @route   GET /api/tractors
// @access  Public
exports.getTractors = async (req, res, next) => {
  try {
    const queryObj = { isDeleted: false };

    // Search query
    if (req.query.search) {
      queryObj.$or = [
        { modelName: { $regex: req.query.search, $options: 'i' } },
        { series: { $regex: req.query.search, $options: 'i' } },
        { overview: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    // Exact matches
    if (req.query.brand) queryObj.brand = req.query.brand;
    if (req.query.category) queryObj.category = req.query.category;
    if (req.query.series) queryObj.series = req.query.series;
    if (req.query.status) queryObj.status = req.query.status;

    // Numerical ranges
    // Horsepower
    if (req.query.minHP || req.query.maxHP) {
      queryObj.horsepower = {};
      if (req.query.minHP) queryObj.horsepower.$gte = Number(req.query.minHP);
      if (req.query.maxHP) queryObj.horsepower.$lte = Number(req.query.maxHP);
    }

    // Price (Lakhs)
    if (req.query.minPrice || req.query.maxPrice) {
      queryObj.price = {};
      if (req.query.minPrice) queryObj.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) queryObj.price.$lte = Number(req.query.maxPrice);
    }

    // Transmission & drive types
    if (req.query.transmission) {
      queryObj.transmission = new RegExp(req.query.transmission, 'i');
    }
    if (req.query.clutch) {
      queryObj.clutch = new RegExp(req.query.clutch, 'i');
    }

    // Booleans
    if (req.query.popular) queryObj.popular = req.query.popular === 'true';
    if (req.query.latest) queryObj.latest = req.query.latest === 'true';
    if (req.query.upcoming) queryObj.upcoming = req.query.upcoming === 'true';
    if (req.query.featured) queryObj.featured = req.query.featured === 'true';

    // Build Query
    let query = Tractor.find(queryObj).populate('brand');

    // Sorting
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt');
    }

    const tractors = await query;
    return successResponse(res, 'Tractors retrieved successfully', tractors);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single tractor by ID or Slug
// @route   GET /api/tractors/:idOrSlug
// @access  Public
exports.getTractor = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    let tractor;

    if (idOrSlug.match(/^[0-9a-fA-F]{24}$/)) {
      tractor = await Tractor.findById(idOrSlug).populate('brand');
    } else {
      tractor = await Tractor.findOne({ slug: idOrSlug, isDeleted: false }).populate('brand');
    }

    if (!tractor) {
      return errorResponse(res, 'Tractor not found', 404);
    }

    return successResponse(res, 'Tractor retrieved successfully', tractor);
  } catch (error) {
    next(error);
  }
};

// @desc    Create new tractor
// @route   POST /api/tractors
// @access  Private (Editor, Admin, Super Admin)
exports.createTractor = async (req, res, next) => {
  try {
    const data = { ...req.body };

    // Parse array inputs
    ['features', 'applications', 'suitableCrops', 'pros', 'cons', 'colors'].forEach((key) => {
      if (typeof data[key] === 'string') {
        try {
          data[key] = JSON.parse(data[key]);
        } catch (e) {
          data[key] = data[key].split(',').map((s) => s.trim());
        }
      }
    });

    // Parse specifications map
    if (typeof data.specifications === 'string') {
      try {
        data.specifications = JSON.parse(data.specifications);
      } catch (e) {
        data.specifications = {};
      }
    }

    // Files handling
    if (req.files) {
      if (req.files.thumbnail && req.files.thumbnail[0]) {
        data.thumbnail = req.files.thumbnail[0].filename;
      }
      if (req.files.brochurePdf && req.files.brochurePdf[0]) {
        data.brochurePdf = req.files.brochurePdf[0].filename;
      }
      if (req.files.gallery) {
        data.gallery = req.files.gallery.map((file) => file.filename);
      }
    }

    // Convert booleans
    ['popular', 'latest', 'upcoming', 'featured'].forEach((key) => {
      if (data[key] !== undefined) {
        data[key] = data[key] === 'true' || data[key] === true;
      }
    });

    const tractor = await Tractor.create(data);
    return successResponse(res, 'Tractor created successfully', tractor, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Update tractor
// @route   PUT /api/tractors/:id
// @access  Private (Editor, Admin, Super Admin)
exports.updateTractor = async (req, res, next) => {
  try {
    const tractor = await Tractor.findById(req.params.id);
    if (!tractor) {
      return errorResponse(res, 'Tractor not found', 404);
    }

    const data = { ...req.body };

    // Parse array fields
    ['features', 'applications', 'suitableCrops', 'pros', 'cons', 'colors'].forEach((key) => {
      if (typeof data[key] === 'string') {
        try {
          data[key] = JSON.parse(data[key]);
        } catch (e) {
          data[key] = data[key].split(',').map((s) => s.trim());
        }
      }
    });

    // Parse specifications map
    if (typeof data.specifications === 'string') {
      try {
        data.specifications = JSON.parse(data.specifications);
      } catch (e) {
        data.specifications = {};
      }
    }

    // Files handling
    if (req.files) {
      if (req.files.thumbnail && req.files.thumbnail[0]) {
        data.thumbnail = req.files.thumbnail[0].filename;
      }
      if (req.files.brochurePdf && req.files.brochurePdf[0]) {
        data.brochurePdf = req.files.brochurePdf[0].filename;
      }
      if (req.files.gallery) {
        const newImages = req.files.gallery.map((file) => file.filename);
        data.gallery = data.gallery ? [...data.gallery, ...newImages] : newImages;
      }
    }

    // Convert booleans
    ['popular', 'latest', 'upcoming', 'featured'].forEach((key) => {
      if (data[key] !== undefined) {
        data[key] = data[key] === 'true' || data[key] === true;
      }
    });

    const updatedTractor = await Tractor.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });

    return successResponse(res, 'Tractor updated successfully', updatedTractor);
  } catch (error) {
    next(error);
  }
};

// @desc    Duplicate tractor
// @route   POST /api/tractors/:id/duplicate
// @access  Private (Editor, Admin, Super Admin)
exports.duplicateTractor = async (req, res, next) => {
  try {
    const original = await Tractor.findById(req.params.id);
    if (!original) {
      return errorResponse(res, 'Tractor not found', 404);
    }

    const duplicatedData = original.toObject();
    delete duplicatedData._id;
    delete duplicatedData.createdAt;
    delete duplicatedData.updatedAt;

    duplicatedData.modelName = `${original.modelName} (Copy)`;
    duplicatedData.status = 'Draft';

    const duplicated = await Tractor.create(duplicatedData);
    return successResponse(res, 'Tractor duplicated successfully', duplicated, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Soft delete tractor
// @route   DELETE /api/tractors/:id/soft
// @access  Private (Editor, Admin, Super Admin)
exports.softDeleteTractor = async (req, res, next) => {
  try {
    const tractor = await Tractor.findById(req.params.id);
    if (!tractor) {
      return errorResponse(res, 'Tractor not found', 404);
    }

    tractor.isDeleted = true;
    tractor.status = 'Trash';
    tractor.deletedAt = new Date();
    await tractor.save();

    return successResponse(res, 'Tractor soft deleted successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Restore soft deleted tractor
// @route   POST /api/tractors/:id/restore
// @access  Private (Editor, Admin, Super Admin)
exports.restoreTractor = async (req, res, next) => {
  try {
    const tractor = await Tractor.findById(req.params.id);
    if (!tractor) {
      return errorResponse(res, 'Tractor not found', 404);
    }

    tractor.isDeleted = false;
    tractor.status = 'Draft';
    tractor.deletedAt = undefined;
    await tractor.save();

    return successResponse(res, 'Tractor restored successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Hard delete tractor
// @route   DELETE /api/tractors/:id
// @access  Private (Admin, Super Admin)
exports.deleteTractor = async (req, res, next) => {
  try {
    const tractor = await Tractor.findById(req.params.id);
    if (!tractor) {
      return errorResponse(res, 'Tractor not found', 404);
    }

    await Tractor.findByIdAndDelete(req.params.id);
    return successResponse(res, 'Tractor permanently deleted');
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk publish tractors
// @route   POST /api/tractors/bulk-publish
// @access  Private (Editor, Admin, Super Admin)
exports.bulkPublish = async (req, res, next) => {
  try {
    const { ids } = req.body;
    if (!ids || !ids.length) {
      return errorResponse(res, 'Please provide tractor IDs', 400);
    }

    await Tractor.updateMany({ _id: { $in: ids } }, { status: 'Published' });
    return successResponse(res, 'Tractors bulk published successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk delete (soft) tractors
// @route   POST /api/tractors/bulk-delete
// @access  Private (Editor, Admin, Super Admin)
exports.bulkDelete = async (req, res, next) => {
  try {
    const { ids } = req.body;
    if (!ids || !ids.length) {
      return errorResponse(res, 'Please provide tractor IDs', 400);
    }

    await Tractor.updateMany(
      { _id: { $in: ids } },
      { isDeleted: true, status: 'Trash', deletedAt: new Date() }
    );
    return successResponse(res, 'Tractors bulk soft deleted successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Global Autocomplete / Suggestions
// @route   GET /api/tractors/search/suggestions
// @access  Public
exports.getSuggestions = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) {
      return successResponse(res, 'Suggestions retrieved', []);
    }

    const suggestions = await Tractor.find({
      modelName: { $regex: q, $options: 'i' },
      isDeleted: false,
      status: 'Published',
    })
      .limit(6)
      .select('modelName slug category horsepower price');

    return successResponse(res, 'Suggestions retrieved successfully', suggestions);
  } catch (error) {
    next(error);
  }
};

// @desc    Compare tractors specifications (returns up to 4 detailed tractors)
// @route   POST /api/tractors/compare
// @access  Public
exports.compareTractors = async (req, res, next) => {
  try {
    const { ids } = req.body;
    if (!ids || !ids.length) {
      return errorResponse(res, 'Tractor IDs are required for comparison', 400);
    }

    if (ids.length > 4) {
      return errorResponse(res, 'Can compare up to 4 tractors only', 400);
    }

    const comparisonList = await Tractor.find({ _id: { $in: ids } }).populate('brand');
    return successResponse(res, 'Comparison data retrieved successfully', comparisonList);
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle Wishlist (Add / Remove)
// @route   POST /api/tractors/wishlist/:id
// @access  Private
exports.toggleWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const tractorId = req.params.id;

    const tractor = await Tractor.findById(tractorId);
    if (!tractor) {
      return errorResponse(res, 'Tractor not found', 404);
    }

    const index = user.wishlist.indexOf(tractorId);
    let message;
    if (index > -1) {
      user.wishlist.splice(index, 1);
      message = 'Tractor removed from wishlist';
    } else {
      user.wishlist.push(tractorId);
      message = 'Tractor added to wishlist';
    }

    await user.save();
    return successResponse(res, message, user.wishlist);
  } catch (error) {
    next(error);
  }
};

// @desc    Add to Recently Viewed
// @route   POST /api/tractors/recent/:id
// @access  Private
exports.addToRecentlyViewed = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const tractorId = req.params.id;

    // Filter duplicates and push to beginning
    user.recentlyViewed = user.recentlyViewed.filter((id) => id.toString() !== tractorId);
    user.recentlyViewed.unshift(tractorId);

    // Limit to max 6 items
    if (user.recentlyViewed.length > 6) {
      user.recentlyViewed.pop();
    }

    await user.save();
    return successResponse(res, 'Added to recently viewed', user.recentlyViewed);
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk Import ready mock data
// @route   POST /api/tractors/bulk-import
// @access  Private (Admin, Super Admin)
exports.bulkImport = async (req, res, next) => {
  try {
    const { items } = req.body;
    if (!items || !items.length) {
      return errorResponse(res, 'Import list is empty', 400);
    }

    const inserted = await Tractor.insertMany(items);
    return successResponse(res, `Successfully imported ${inserted.length} tractors`, inserted);
  } catch (error) {
    next(error);
  }
};

// @desc    Bulk Export ready database
// @route   GET /api/tractors/bulk-export
// @access  Private (Admin, Super Admin)
exports.bulkExport = async (req, res, next) => {
  try {
    const tractors = await Tractor.find({ isDeleted: false });
    return successResponse(res, 'Export retrieved successfully', tractors);
  } catch (error) {
    next(error);
  }
};
