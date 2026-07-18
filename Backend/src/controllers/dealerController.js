const Dealer = require('../models/Dealer');
const { successResponse, errorResponse } = require('../utils/apiResponse');

exports.getDealers = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.state) filter.state = new RegExp(`^${req.query.state}$`, 'i');
    if (req.query.district) filter.district = new RegExp(`^${req.query.district}$`, 'i');
    if (req.query.village) filter.village = new RegExp(`^${req.query.village}$`, 'i');
    if (req.query.brand) {
      filter.brandsAuthorized = req.query.brand;
    }

    const dealers = await Dealer.find(filter).populate('brandsAuthorized');
    return successResponse(res, 'Dealers retrieved successfully', dealers);
  } catch (error) {
    next(error);
  }
};

exports.getDealer = async (req, res, next) => {
  try {
    const dealer = await Dealer.findById(req.params.id).populate('brandsAuthorized');
    if (!dealer) {
      return errorResponse(res, 'Dealer not found', 404);
    }
    return successResponse(res, 'Dealer retrieved successfully', dealer);
  } catch (error) {
    next(error);
  }
};

exports.createDealer = async (req, res, next) => {
  try {
    const data = { ...req.body };
    
    // Parse brands authorization list if sent as string
    if (typeof data.brandsAuthorized === 'string') {
      try {
        data.brandsAuthorized = JSON.parse(data.brandsAuthorized);
      } catch (e) {
        data.brandsAuthorized = data.brandsAuthorized.split(',').map(s => s.trim());
      }
    }
    
    if (typeof data.services === 'string') {
      try {
        data.services = JSON.parse(data.services);
      } catch (e) {
        data.services = data.services.split(',').map(s => s.trim());
      }
    }

    const dealer = await Dealer.create(data);
    return successResponse(res, 'Dealer created successfully', dealer, 201);
  } catch (error) {
    next(error);
  }
};

exports.updateDealer = async (req, res, next) => {
  try {
    const dealer = await Dealer.findById(req.params.id);
    if (!dealer) {
      return errorResponse(res, 'Dealer not found', 404);
    }

    const data = { ...req.body };
    if (typeof data.brandsAuthorized === 'string') {
      try {
        data.brandsAuthorized = JSON.parse(data.brandsAuthorized);
      } catch (e) {
        data.brandsAuthorized = data.brandsAuthorized.split(',').map(s => s.trim());
      }
    }
    if (typeof data.services === 'string') {
      try {
        data.services = JSON.parse(data.services);
      } catch (e) {
        data.services = data.services.split(',').map(s => s.trim());
      }
    }

    const updated = await Dealer.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });

    return successResponse(res, 'Dealer updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

exports.deleteDealer = async (req, res, next) => {
  try {
    const dealer = await Dealer.findById(req.params.id);
    if (!dealer) {
      return errorResponse(res, 'Dealer not found', 404);
    }

    await Dealer.findByIdAndDelete(req.params.id);
    return successResponse(res, 'Dealer permanently deleted');
  } catch (error) {
    next(error);
  }
};

// @desc    Add review to dealer
// @route   POST /api/dealers/:id/reviews
// @access  Private
exports.addDealerReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const dealer = await Dealer.findById(req.params.id);

    if (!dealer) {
      return errorResponse(res, 'Dealer not found', 404);
    }

    // Check if user already reviewed
    const alreadyReviewed = dealer.reviews.find(
      (r) => r.user.toString() === req.user.id.toString()
    );

    if (alreadyReviewed) {
      return errorResponse(res, 'You have already reviewed this dealer', 400);
    }

    const review = {
      user: req.user.id,
      name: req.user.name,
      rating: Number(rating),
      comment,
    };

    dealer.reviews.push(review);
    dealer.calculateAverageRating();

    await dealer.save();
    return successResponse(res, 'Review added successfully', dealer);
  } catch (error) {
    next(error);
  }
};
