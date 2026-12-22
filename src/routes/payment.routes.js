const express = require('express');

const router = express.Router();

// GET /api/payments/methods
router.get('/methods', (_req, res) => {
  return res.json({
    methods: [
      {
        id: 'COD',
        label: 'Cash on Delivery (COD)',
        description: 'Pay in cash or UPI upon delivery.',
        status: 'active',
        enabled: true,
      },
      {
        id: 'ONLINE',
        label: 'Online Payments / Card / UPI',
        description: 'Razorpay / Stripe integration launching soon.',
        status: 'coming_soon',
        enabled: false,
      },
    ],
  });
});

// POST /api/payments/online/create-intent (placeholder)
router.post('/online/create-intent', (_req, res) => {
  return res.status(501).json({
    message: 'Online payments/card are coming soon. Please use Cash on Delivery (COD).',
  });
});

module.exports = router;
