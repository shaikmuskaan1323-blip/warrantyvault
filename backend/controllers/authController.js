const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');

function issueToken(userId) {
  if (!process.env.JWT_SECRET) {
    const error = new Error('JWT_SECRET is not configured on the server.');
    error.status = 500;
    throw error;
  }
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function safeUser(user) {
  return { id: user._id, name: user.name, email: user.email };
}

exports.register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    const { name, email, password } = req.body;
    if (await User.exists({ email: email.toLowerCase().trim() })) {
      return res.status(409).json({ message: 'An account with that email already exists.' });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: passwordHash });
    return res.status(201).json({ token: issueToken(user._id.toString()), user: safeUser(user) });
  } catch (error) {
    return next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    const email = req.body.email.toLowerCase().trim();
    const user = await User.findOne({ email }).select('+password');
    const passwordMatches = user && await bcrypt.compare(req.body.password, user.password);
    if (!passwordMatches) return res.status(401).json({ message: 'Email or password is incorrect.' });
    return res.json({ token: issueToken(user._id.toString()), user: safeUser(user) });
  } catch (error) {
    return next(error);
  }
};

exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'Account not found.' });
    return res.json({ user: safeUser(user) });
  } catch (error) {
    return next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    const email = req.body.email.toLowerCase().trim();
    const duplicate = await User.exists({ email, _id: { $ne: req.userId } });
    if (duplicate) return res.status(409).json({ message: 'That email is already in use.' });
    const user = await User.findByIdAndUpdate(
      req.userId,
      { name: req.body.name, email },
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ message: 'Account not found.' });
    return res.json({ user: safeUser(user) });
  } catch (error) {
    return next(error);
  }
};
