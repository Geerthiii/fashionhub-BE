const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { protect, signToken } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({ message: 'Name, email and password (min 6 chars) are required' });
    }
    const normalized = String(email).trim().toLowerCase();
    const exists = await User.findOne({ email: normalized });
    if (exists) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: String(name).trim(),
      email: normalized,
      phone: phone ? String(phone).trim() : '',
      passwordHash,
      role: 'customer',
    });
    const token = signToken(user);
    return res.status(201).json({ token, user: user.toPublic() });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Registration failed' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    const token = signToken(user);
    return res.json({ token, user: user.toPublic() });
  } catch (err) {
    return res.status(500).json({ message: err.message || 'Login failed' });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  return res.json({ user: req.user.toPublic() });
});

// PUT /api/auth/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, phone } = req.body;
    if (name) req.user.name = String(name).trim();
    if (phone !== undefined) req.user.phone = String(phone).trim();
    await req.user.save();
    return res.json({ user: req.user.toPublic() });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/addresses
router.post('/addresses', protect, async (req, res) => {
  try {
    const { label, fullName, phone, street, city, state, pincode } = req.body;
    if (!fullName || !phone || !street || !city || !pincode) {
      return res.status(400).json({ message: 'All address fields are required' });
    }
    req.user.addresses.push({ label, fullName, phone, street, city, state, pincode });
    await req.user.save();
    return res.status(201).json({ user: req.user.toPublic() });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// DELETE /api/auth/addresses/:addressId
router.delete('/addresses/:addressId', protect, async (req, res) => {
  try {
    req.user.addresses = req.user.addresses.filter(
      (a) => String(a._id) !== req.params.addressId,
    );
    await req.user.save();
    return res.json({ user: req.user.toPublic() });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;
