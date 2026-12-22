const express = require('express');
const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');
const ContactMessage = require('../models/ContactMessage');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// All admin routes require authentication + admin role
router.use(protect, requireAdmin);

// GET /api/admin/stats
router.get('/stats', async (_req, res) => {
  try {
    const [products, orders, userCount, unreadMessages] = await Promise.all([
      Product.find({}),
      Order.find({}),
      User.countDocuments({}),
      ContactMessage.countDocuments({ status: 'New' }),
    ]);

    const totalRevenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    const lowStockCount = products.filter((p) => p.stock <= 5).length;
    const pendingOrders = orders.filter((o) => o.status === 'Pending').length;

    return res.json({
      totalRevenue,
      totalOrders: orders.length,
      pendingOrders,
      activeProducts: products.length,
      lowStockCount,
      userCount,
      unreadMessages,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/users
router.get('/users', async (_req, res) => {
  try {
    const users = await User.find({}).select('-passwordHash').sort({ createdAt: -1 });
    return res.json({ users: users.map((u) => u.toPublic()) });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/messages
router.get('/messages', async (_req, res) => {
  try {
    const messages = await ContactMessage.find({}).sort({ createdAt: -1 });
    return res.json({ messages: messages.map((m) => m.toPublic()) });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// PATCH /api/admin/messages/:id/review
router.patch('/messages/:id/review', async (req, res) => {
  try {
    const msg = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { status: 'Reviewed' },
      { new: true },
    );
    if (!msg) return res.status(404).json({ message: 'Message not found' });
    return res.json({ message: msg.toPublic() });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;
