const Video = require('../models/Video');
const { successResponse, errorResponse } = require('../utils/apiResponse');

// @desc    Get all videos
// @route   GET /api/videos
// @access  Public
exports.getVideos = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.category) filter.category = req.query.category;
    if (req.query.featured === 'true') filter.featured = true;
    const videos = await Video.find(filter).sort('-createdAt');
    return successResponse(res, 'Videos retrieved successfully', videos);
  } catch (error) {
    next(error);
  }
};

// @desc    Get single video
// @route   GET /api/videos/:id
// @access  Public
exports.getVideo = async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return errorResponse(res, 'Video not found', 404);
    return successResponse(res, 'Video retrieved successfully', video);
  } catch (error) {
    next(error);
  }
};

// @desc    Create video
// @route   POST /api/videos
// @access  Private (Admin, Super Admin, Editor, Content Manager)
exports.createVideo = async (req, res, next) => {
  try {
    const { title, youtubeUrl, category, description, featured, status } = req.body;
    const video = await Video.create({ title, youtubeUrl, category, description, featured, status });
    return successResponse(res, 'Video created successfully', video, 201);
  } catch (error) {
    next(error);
  }
};

// @desc    Update video
// @route   PUT /api/videos/:id
// @access  Private
exports.updateVideo = async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return errorResponse(res, 'Video not found', 404);
    const updateFields = { ...req.body };
    if (updateFields.featured !== undefined) {
      updateFields.featured = updateFields.featured === 'true' || updateFields.featured === true;
    }
    // Re-extract YouTube ID if URL changed
    if (updateFields.youtubeUrl) {
      const match = updateFields.youtubeUrl.match(
        /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i
      );
      if (match) {
        updateFields.youtubeId = match[1];
        if (!updateFields.thumbnail) {
          updateFields.thumbnail = `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`;
        }
      }
    }
    const updated = await Video.findByIdAndUpdate(req.params.id, updateFields, {
      new: true, runValidators: true,
    });
    return successResponse(res, 'Video updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete video
// @route   DELETE /api/videos/:id
// @access  Private (Admin, Super Admin)
exports.deleteVideo = async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return errorResponse(res, 'Video not found', 404);
    await Video.findByIdAndDelete(req.params.id);
    return successResponse(res, 'Video deleted successfully');
  } catch (error) {
    next(error);
  }
};
