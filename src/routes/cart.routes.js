const express = require('express');
const Cart = require('../models/Cart');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/cart
router.get('/', protect, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    return res.json({ items: cart ? cart.items : [] });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// PUT /api/cart — sync cart items
router.put('/', protect, async (req, res) => {
  try {
    const items = Array.isArray(req.body.items) ? req.body.items : [];
    const cart = await Cart.findOneAndUpdate(
      { user: req.user._id },
      { user: req.user._id, items },
      { upsert: true, new: true },
    );
    return res.json({ items: cart.items });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// DELETE /api/cart — clear cart
router.delete('/', protect, async (req, res) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
    return res.json({ ok: true, items: [] });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;
