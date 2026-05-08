const jwt           = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const UserModel     = require('../models/user.model');

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// POST /api/auth/signup
const signup = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }

  const { name, email, password, address } = req.body;

  try {
    const existing = await UserModel.findByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'Email already in use' });
    }

    // only normal users can self-register
    const user = await UserModel.create({ name, email, password, address, role: 'user' });
    const token = generateToken(user);

    res.status(201).json({ token, user });
  } catch (err) {
    console.error('signup error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }

  const { email, password } = req.body;

  try {
    const user = await UserModel.findByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await UserModel.comparePassword(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user);
    const { password: _pw, ...safeUser } = user;

    res.json({ token, user: safeUser });
  } catch (err) {
    console.error('login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// PUT /api/auth/change-password
const changePassword = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }

  const { currentPassword, password } = req.body;

  try {
    const user = await UserModel.findByEmail(req.user.email ||
      (await UserModel.findById(req.user.id))?.email);

    // have to fetch full record to compare password
    const fullUser = await require('../config/db').query(
      'SELECT * FROM users WHERE id = $1', [req.user.id]
    );
    const dbUser = fullUser.rows[0];

    if (!dbUser) return res.status(404).json({ message: 'User not found' });

    const isMatch = await UserModel.comparePassword(currentPassword, dbUser.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    await UserModel.updatePassword(req.user.id, password);
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error('changePassword error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { signup, login, changePassword };
