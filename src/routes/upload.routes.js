const express = require('express');
const { protect, requireAdmin } = require('../middleware/auth');
const { getPublicImageUrl, uploadMiddleware } = require('../services/storage');

const router = express.Router();

// POST /api/upload/product-image (Admin)
// Saves uploaded images to Cloudflare R2 or the local fallback folder.
router.post(
  '/product-image',
  protect,
  requireAdmin,
  uploadMiddleware.single('image'),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'Please attach an image file under field "image"' });
      }
      const result = await getPublicImageUrl(req.file, req);
      return res.status(201).json({
        message: 'Image saved to temporary folder (ready for Cloudflare R2 migration)',
        filename: req.file.filename,
        ...(typeof result === 'string' ? { url: result, path: result } : result),
      });
    } catch (err) {
      return res.status(500).json({ message: err.message });
    }
  },
);

module.exports = router;
