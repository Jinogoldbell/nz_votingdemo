const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

exports.protect = asyncHandler(async (req, _res, next) => {
  let token = req.cookies?.token;
  const h = req.headers.authorization;
  if (!token && h?.startsWith('Bearer ')) token = h.split(' ')[1];
  if (!token) throw new ApiError(401, 'Not authenticated');
  let decoded;
  try { decoded = jwt.verify(token, process.env.JWT_SECRET); }
  catch { throw new ApiError(401, 'Invalid or expired session'); }
  const user = await User.findById(decoded.id);
  if (!user) throw new ApiError(401, 'Account no longer exists');
  req.user = user;
  next();
});

// Role-based access control: authorize('admin')
exports.authorize = (...roles) => (req, _res, next) =>
  roles.includes(req.user?.role) ? next() : next(new ApiError(403, 'You do not have permission to do that'));
