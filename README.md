# FashionHub Backend (Node.js + Express + MongoDB Atlas)

## Setup

```bash
cd backend
npm install
cp .env.example .env   # Fill your MONGODB_URI and JWT_SECRET
npm run seed           # Seeds admin, demo customer, and initial sarees
npm run dev            # Runs API at http://localhost:5000/api
```

## Demo Credentials
- **Admin:** `admin@fashionhub.com` / `admin123`
- **Customer:** `priya@fashionhub.com` / `priya123`

## API Endpoints
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile`, `POST /api/auth/addresses`, `DELETE /api/auth/addresses/:addressId`
- **Products:** `GET /api/products`, `GET /api/products/:id`, `POST /api/products` (Admin), `PUT /api/products/:id` (Admin), `DELETE /api/products/:id` (Admin)
- **Cart:** `GET /api/cart`, `PUT /api/cart`, `DELETE /api/cart`
- **Orders:** `POST /api/orders` (COD), `GET /api/orders/my`, `GET /api/orders` (Admin), `PATCH /api/orders/:id/status` (Admin)
- **Payments:** `GET /api/payments/methods`, `POST /api/payments/online/create-intent` (Coming Soon — `501`)
- **Uploads (Temp local -> Cloudflare R2 ready):** `POST /api/upload/product-image` (Admin, multipart field `image`)
- **Contact:** `POST /api/contact`
- **Admin:** `GET /api/admin/stats`, `GET /api/admin/users`, `GET /api/admin/messages`, `PATCH /api/admin/messages/:id/review`

## Frontend API URL
Set `EXPO_PUBLIC_API_URL` in the root `.env` if testing on a physical phone over Wi-Fi, e.g.:
```
EXPO_PUBLIC_API_URL=http://192.168.1.10:5000/api
```
When the backend is offline, the Expo app automatically falls back to its built-in persistent demo store so every page works immediately.
