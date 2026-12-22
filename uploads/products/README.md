# Temporary Product Images Folder

Product images uploaded via `POST /api/upload/product-image` are temporarily saved in this directory and served at `/uploads/products/<filename>`.

When ready to migrate to **Cloudflare R2**:
1. Set `STORAGE_DRIVER=r2` and fill `R2_*` values in `backend/.env`.
2. Update `getPublicImageUrl` / multer storage in `backend/src/services/storage.js` to upload via `@aws-sdk/client-s3`.
