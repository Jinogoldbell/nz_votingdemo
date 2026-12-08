const bcrypt = require('bcryptjs');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { sign, cookieOptions } = require('../utils/token');

const publicUser = (u) => ({
  id: u._id, fullName: u.fullName, email: u.email, role: u.role,
  electorateId: u.electorateId, isEligible: u.isEligible, hasVoted: u.hasVoted,
});
const ageOn = (dob, now = new Date()) => {
  let a = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) a--;
  return a;
};
const sendToken = (res, user, status = 200) => {
  const token = sign(user._id);
  res.cookie('token', token, cookieOptions());
  res.status(status).json({ token, user: publicUser(user) });
};

exports.register = asyncHandler(async (req, res) => {
  const { fullName, email, password, dateOfBirth } = req.body;
  if (await User.exists({ email: email.toLowerCase() })) throw new ApiError(409, 'An account with this email already exists');

  const dob = new Date(dateOfBirth);
  const user = await User.create({
    fullName, email, dateOfBirth: dob,
    password: await bcrypt.hash(password, 12),
    role: 'voter',                       // never accept a role from the client
    isEligible: ageOn(dob) >= 18,        // demo rule: 18+
  });
  sendToken(res, user, 201);
});

exports.login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() }).select('+password');
  // Same message for unknown email and wrong password to avoid account enumeration
  if (!user || !(await bcrypt.compare(req.body.password, user.password))) throw new ApiError(401, 'Invalid email or password');
  sendToken(res, user);
});

exports.me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('electorateId', 'name region');
  res.json({ user: { ...publicUser(user), electorate: user.electorateId } });
});

exports.logout = (_req, res) => {
  res.clearCookie('token', { ...cookieOptions(), maxAge: 0 });
  res.json({ message: 'Logged out' });
};
