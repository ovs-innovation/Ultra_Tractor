const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { errorResponse } = require('../utils/apiResponse');

// Protect routes
const protect = async (req, res, next) => {
  let token;

  // Read token from headers or cookies
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  }

  if (!token) {
    return errorResponse(res, 'Not authorized to access this route', 401);
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'ultra_tractor_secret_key_987654321');

    // Get user from token
    req.user = await User.findById(decoded.id).select('+password');

    if (!req.user) {
      return errorResponse(res, 'User no longer exists', 401);
    }

    if (req.user.status === 'Blocked') {
      return errorResponse(res, 'Your account has been blocked. Please contact support.', 403);
    }

    next();
  } catch (error) {
    return errorResponse(res, 'Not authorized to access this route', 401);
  }
};

// Grant access to specific roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'User context not found. Auth protect middleware is required.', 500);
    }

    if (!roles.includes(req.user.role)) {
      return errorResponse(
        res,
        `User role '${req.user.role}' is not authorized to perform this action`,
        403
      );
    }
    next();
  };
};

module.exports = {
  protect,
  authorize,
};
