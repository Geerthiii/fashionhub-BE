const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');

// Uploads to Cloudflare R2 when configured; otherwise uses local uploads.
const UPLOAD_DIR = path.join(__dirname, '../../uploads/products');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed'));
    }
    cb(null, true);
  },
});

async function getPublicImageUrl(file, req) {
  const driver = process.env.STORAGE_DRIVER || 'local';
  const ext = (path.extname(file.originalname || '.jpg') || '.jpg').toLowerCase();
  const filename = `saree-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext || '.jpg'}`;

  if (
    driver === 'r2'
    && process.env.R2_ACCOUNT_ID
    && process.env.R2_ACCESS_KEY_ID
    && process.env.R2_SECRET_ACCESS_KEY
    && process.env.R2_BUCKET_NAME
  ) {
    const client = new S3Client({
      region: 'auto',
      endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
      },
    });
    const key = `products/${filename}`;
    await client.send(new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
    }));
    const publicBase = (process.env.R2_PUBLIC_URL || '').replace(/\/$/, '');
    if (!publicBase) throw new Error('R2_PUBLIC_URL is not configured');
    const url = `${publicBase}/${key}`;
    return { path: key, url };
  }

  const localPath = path.join(UPLOAD_DIR, filename);
  fs.writeFileSync(localPath, file.buffer);
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  return {
    path: `/uploads/products/${filename}`,
    url: `${baseUrl}/uploads/products/${filename}`,
  };
}

module.exports = { UPLOAD_DIR, uploadMiddleware, getPublicImageUrl };
