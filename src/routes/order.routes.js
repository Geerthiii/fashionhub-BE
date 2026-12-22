const express = require('express');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, optionalAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// POST /api/orders — COD Order Placement
router.post('/', optionalAuth, async (req, res) => {
  try {
    const { customerName, customerEmail, shippingAddress, items, paymentMethod, couponCode } =
      req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Order items cannot be empty' });
    }
    if (paymentMethod && paymentMethod !== 'COD') {
      return res.status(400).json({
        message: 'Online payments/card are coming soon. Please use Cash on Delivery (COD).',
      });
    }

    const subtotal = items.reduce((sum, i) => sum + Number(i.price) * Number(i.quantity), 0);
    const discount =
      couponCode && String(couponCode).toUpperCase() === 'SILK10'
        ? Math.round(subtotal * 0.1)
        : 0;
    const shipping = subtotal >= 999 ? 0 : 99;
    const total = Math.max(0, subtotal - discount + shipping);

    const orderNumber = `FH-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const order = await Order.create({
      orderNumber,
      user: req.userId || null,
      customerName: customerName || shippingAddress?.fullName || 'Customer',
      customerEmail: String(customerEmail || '').toLowerCase(),
      status: 'Pending',
      paymentMethod: 'COD',
      paymentStatus: 'Pending on Delivery',
      shippingAddress,
      items,
      subtotal,
      discount,
      shipping,
      total,
      couponCode: discount > 0 ? 'SILK10' : '',
    });

    // Best-effort inventory decrement
    for (const item of items) {
      if (item.productId && /^[a-f0-9]{24}$/i.test(item.productId)) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: -Math.max(1, Number(item.quantity) || 1) },
        }).catch(() => {});
      }
    }

    return res.status(201).json({ order: order.toPublic() });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// GET /api/orders/my — logged in customer's orders
router.get('/my', protect, async (req, res) => {
  try {
    const orders = await Order.find({
      $or: [{ user: req.user._id }, { customerEmail: req.user.email }],
    }).sort({ createdAt: -1 });
    return res.json({ orders: orders.map((o) => o.toPublic()) });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// GET /api/orders (Admin)
router.get('/', protect, requireAdmin, async (_req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    return res.json({ orders: orders.map((o) => o.toPublic()) });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// PATCH /api/orders/:id/status (Admin)
router.patch('/:id/status', protect, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Invalid order status' });
    }
    const existing = await Order.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Order not found' });

    const prevStatus = existing.status;
    existing.status = status;
    if (status === 'Delivered') existing.paymentStatus = 'Paid';
    await existing.save();

    // Reverse stock when cancelled, or re-deduct if moved out of cancelled
    if (prevStatus !== status) {
      const factor = status === 'Cancelled' ? 1 : prevStatus === 'Cancelled' ? -1 : 0;
      if (factor !== 0) {
        for (const item of existing.items || []) {
          if (item.productId && /^[a-f0-9]{24}$/i.test(item.productId)) {
            await Product.findByIdAndUpdate(item.productId, {
              $inc: { stock: factor * Math.max(1, Number(item.quantity) || 1) },
            }).catch(() => {});
          }
        }
      }
    }

    return res.json({ order: existing.toPublic() });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;
