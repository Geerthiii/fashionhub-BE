const express = require('express');
const Product = require('../models/Product');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const { category, q, sort } = req.query;
    const filter = { isActive: true };
    if (category && category !== 'all' && category !== 'collections') {
      filter.category = category;
    }
    if (q && String(q).trim()) {
      const regex = new RegExp(String(q).trim(), 'i');
      filter.$or = [{ name: regex }, { collection: regex }, { fabric: regex }, { occasion: regex }];
    }

    let sortSpec = { createdAt: -1 };
    if (sort === 'price_asc') sortSpec = { price: 1 };
    else if (sort === 'price_desc') sortSpec = { price: -1 };
    else if (sort === 'rating') sortSpec = { rating: -1 };

    const products = await Product.find(filter).sort(sortSpec);
    return res.json({ products: products.map((p) => p.toPublic()) });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    return res.json({ product: product.toPublic() });
  } catch {
    return res.status(404).json({ message: 'Product not found' });
  }
});

// POST /api/products (Admin)
router.post('/', protect, requireAdmin, async (req, res) => {
  try {
    const product = await Product.create(req.body);
    return res.status(201).json({ product: product.toPublic() });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// PUT /api/products/:id (Admin)
router.put('/:id', protect, requireAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    return res.json({ product: product.toPublic() });
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// DELETE /api/products/:id (Admin)
router.delete('/:id', protect, requireAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

module.exports = router;
