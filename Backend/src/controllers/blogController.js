const Blog = require('../models/Blog');
const { successResponse, errorResponse } = require('../utils/apiResponse');

exports.getBlogs = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.type) filter.type = req.query.type; // 'Blog', 'News', 'Tip'
    if (req.query.status) filter.status = req.query.status;
    if (req.query.tag) filter.tags = req.query.tag;

    const blogs = await Blog.find(filter)
      .populate('author', 'name email')
      .sort('-createdAt');

    return successResponse(res, 'Blogs retrieved successfully', blogs);
  } catch (error) {
    next(error);
  }
};

exports.getBlog = async (req, res, next) => {
  try {
    const { idOrSlug } = req.params;
    let blog;

    if (idOrSlug.match(/^[0-9a-fA-F]{24}$/)) {
      blog = await Blog.findById(idOrSlug).populate('author', 'name email');
    } else {
      blog = await Blog.findOne({ slug: idOrSlug }).populate('author', 'name email');
    }

    if (!blog) {
      return errorResponse(res, 'Article not found', 404);
    }

    // Increment view count
    blog.views += 1;
    await blog.save();

    return successResponse(res, 'Article retrieved successfully', blog);
  } catch (error) {
    next(error);
  }
};

exports.createBlog = async (req, res, next) => {
  try {
    const data = { ...req.body };
    data.author = req.user.id;

    if (req.file) {
      data.thumbnail = req.file.filename;
    }

    if (typeof data.tags === 'string') {
      try {
        data.tags = JSON.parse(data.tags);
      } catch (e) {
        data.tags = data.tags.split(',').map((s) => s.trim());
      }
    }

    const blog = await Blog.create(data);
    return successResponse(res, 'Article created successfully', blog, 201);
  } catch (error) {
    next(error);
  }
};

exports.updateBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return errorResponse(res, 'Article not found', 404);
    }

    const data = { ...req.body };
    if (req.file) {
      data.thumbnail = req.file.filename;
    }

    if (typeof data.tags === 'string') {
      try {
        data.tags = JSON.parse(data.tags);
      } catch (e) {
        data.tags = data.tags.split(',').map((s) => s.trim());
      }
    }

    const updated = await Blog.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
    });

    return successResponse(res, 'Article updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

exports.deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return errorResponse(res, 'Article not found', 404);
    }

    await Blog.findByIdAndDelete(req.params.id);
    return successResponse(res, 'Article deleted successfully');
  } catch (error) {
    next(error);
  }
};
