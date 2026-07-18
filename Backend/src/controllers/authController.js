const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { successResponse, errorResponse } = require('../utils/apiResponse');

// Generate JWT token helper
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'ultra_tractor_secret_key_987654321', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

// Send Token response
const sendTokenResponse = (user, statusCode, res, message) => {
  const token = generateToken(user._id);

  const cookieOptions = {
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    httpOnly: true,
  };

  if (process.env.NODE_ENV === 'production') {
    cookieOptions.secure = true;
  }

  // Hide password
  user.password = undefined;

  res.cookie('token', token, cookieOptions);

  return successResponse(res, message, {
    token,
    user,
  }, statusCode);
};

// @desc    Register user
// @route   POST /api/auth/signup
// @access  Public
exports.signup = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) {
      return errorResponse(res, 'User already exists with this email', 400);
    }

    // Determine initial role (first user will be Super Admin)
    const isFirstUser = (await User.countDocuments({})) === 0;
    const role = isFirstUser ? 'Super Admin' : 'User';

    user = await User.create({
      name,
      email,
      password,
      phone,
      role,
    });

    sendTokenResponse(user, 217, res, 'User registered successfully'); // Using 217/201
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return errorResponse(res, 'Please provide email and password', 400);
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return errorResponse(res, 'Invalid credentials', 401);
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return errorResponse(res, 'Invalid credentials', 401);
    }

    if (user.status === 'Blocked') {
      return errorResponse(res, 'Your account is blocked. Please contact support.', 403);
    }

    sendTokenResponse(user, 200, res, 'Logged in successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user
// @route   GET /api/auth/logout
// @access  Public
exports.logout = async (req, res, next) => {
  try {
    res.cookie('token', 'none', {
      expires: new Date(Date.now() + 10 * 1000),
      httpOnly: true,
    });

    return successResponse(res, 'Logged out successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/profile
// @access  Private
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
      .populate('wishlist')
      .populate('recentlyViewed');
    return successResponse(res, 'Profile retrieved successfully', user);
  } catch (error) {
    next(error);
  }
};

// @desc    Update profile
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const fieldsToUpdate = {
      name: req.body.name,
      phone: req.body.phone,
      address: req.body.address,
      state: req.body.state,
      district: req.body.district,
      village: req.body.village,
    };

    if (req.file) {
      fieldsToUpdate.profileImage = req.file.filename;
    } else if (req.body.profileImage) {
      fieldsToUpdate.profileImage = req.body.profileImage;
    }

    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true,
    }).populate('wishlist');

    return successResponse(res, 'Profile updated successfully', user);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete account
// @route   DELETE /api/auth/profile
// @access  Private
exports.deleteAccount = async (req, res, next) => {
  try {
    await User.findByIdAndDelete(req.user.id);
    res.cookie('token', 'none', {
      expires: new Date(Date.now() + 10 * 1000),
      httpOnly: true,
    });
    return successResponse(res, 'Account deleted successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot Password Request
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return errorResponse(res, 'User not found with this email', 404);
    }

    // Mock reset token flow: in production send email.
    // For local, we will return a reset code directly for testing ease!
    const mockResetToken = Math.floor(100000 + Math.random() * 900000).toString();
    // Cache it on the user object (we can abuse address fields or just reply with it)
    user.address = `RESET_CODE:${mockResetToken}`;
    await user.save();

    return successResponse(res, 'Password reset instructions sent (Mock Code provided)', {
      resetCode: mockResetToken,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset Password
// @route   POST /api/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res, next) => {
  try {
    const { email, resetCode, newPassword } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    if (!user.address || !user.address.includes(`RESET_CODE:${resetCode}`)) {
      return errorResponse(res, 'Invalid reset code', 400);
    }

    user.password = newPassword;
    user.address = ''; // Clear reset code
    await user.save();

    return successResponse(res, 'Password reset successful');
  } catch (error) {
    next(error);
  }
};

// @desc    Manage Users - Get All
// @route   GET /api/auth/users
// @access  Private (Admin/Super Admin)
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).sort('-createdAt');
    return successResponse(res, 'All users retrieved successfully', users);
  } catch (error) {
    next(error);
  }
};

// @desc    Manage Users - Update Role and Status
// @route   PUT /api/auth/users/:id
// @access  Private (Super Admin / Admin)
exports.updateUserRoleAndStatus = async (req, res, next) => {
  try {
    const { role, status } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    // Prevent changing role of another Super Admin unless you are Super Admin
    if (user.role === 'Super Admin' && req.user.role !== 'Super Admin') {
      return errorResponse(res, 'Only Super Admin can update Super Admin role', 403);
    }

    if (role) user.role = role;
    if (status) user.status = status;

    await user.save();
    return successResponse(res, 'User configuration updated successfully', user);
  } catch (error) {
    next(error);
  }
};

// @desc    Manage Users - Delete User
// @route   DELETE /api/auth/users/:id
// @access  Private (Super Admin / Admin)
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return errorResponse(res, 'User not found', 404);
    }

    if (user.role === 'Super Admin') {
      return errorResponse(res, 'Cannot delete Super Admin accounts', 400);
    }

    await User.findByIdAndDelete(req.params.id);
    return successResponse(res, 'User account deleted successfully');
  } catch (error) {
    next(error);
  }
};

// @desc    Change Password
// @route   PUT /api/auth/change-password
// @access  Private
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return errorResponse(res, 'Please provide current and new password', 400);
    }

    if (newPassword.length < 6) {
      return errorResponse(res, 'Password must be at least 6 characters long', 400);
    }

    const user = await User.findById(req.user.id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return errorResponse(res, 'Current password is incorrect', 401);
    }

    user.password = newPassword;
    await user.save();

    return successResponse(res, 'Password updated successfully');
  } catch (error) {
    next(error);
  }
};
