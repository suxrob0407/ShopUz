# 🛒 ShopUz — Full Stack E-Commerce

**Stack:** React (Vite) + Node.js (Express) + MongoDB Atlas + JWT + Stripe

---

## 🚀 Ishga tushirish

### Backend
```bash
cd backend
npm install
# .env faylini tekshiring (MongoDB URI allaqachon sozlangan)
npm run dev        # http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env   # Stripe key qo'shing (ixtiyoriy)
npm run dev            # http://localhost:3000
```

---

## ✅ Tuzatilgan xatolar

| Fayl | Muammo | Tuzatish |
|------|--------|----------|
| `cartRoutes.js` | `/:productId` ishlatilgan | `/:itemId` ga o'zgartirildi |
| `cartRoutes.js` | POST da `= quantity` | `+= quantity` ga o'zgartirildi |
| `orderRoutes.js` | `500000 UZS` narx | `$10 USD` shipping, `12% tax` |
| `paymentRoutes.js` | Stripe yo'q edi | To'liq Stripe + manual fallback |
| `authRoutes.js` | `/me` va `/profile` mos emas | Ikkalasi ham ishlaydi |
| `server.js` | Controllers ishlatilmagan | Routes to'g'ridan-to'g'ri ishlaydi |

---

## 📡 API Endpointlar

### Auth
- `POST /api/auth/register` — Ro'yxat
- `POST /api/auth/login` — Kirish
- `GET  /api/auth/profile` — Profil (JWT)
- `PUT  /api/auth/profile` — Profil yangilash (JWT)

### Mahsulotlar
- `GET    /api/products?search=&category=&page=&limit=`
- `GET    /api/products/:id`
- `POST   /api/products` *(Admin)*
- `PUT    /api/products/:id` *(Admin)*
- `DELETE /api/products/:id` *(Admin)*
- `POST   /api/products/:id/reviews` *(JWT)*

### Savat
- `GET    /api/cart`
- `POST   /api/cart` — `{ productId, quantity }`
- `PUT    /api/cart/:itemId` — `{ quantity }`
- `DELETE /api/cart/:itemId`
- `DELETE /api/cart` — Butun savatni tozalash

### Buyurtmalar
- `POST /api/orders` — `{ shippingAddress, paymentMethod }`
- `GET  /api/orders/my`
- `GET  /api/orders/:id`
- `GET  /api/orders` *(Admin)*
- `PUT  /api/orders/:id/status` *(Admin)*

### To'lov
- `GET  /api/payment/config`
- `POST /api/payment/create-intent` — `{ orderId }`
- `POST /api/payment/confirm` — `{ orderId, paymentIntentId }`
- `PUT  /api/payment/:orderId/pay` — Manual (test)
- `POST /api/payment/webhook` — Stripe webhook

---

## 🔑 .env sozlamalari

```env
PORT=5000
MONGO_URI=mongodb+srv://...  # Atlas URI (allaqachon bor)
JWT_SECRET=your_secret_key
JWT_EXPIRE=30d
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLIC_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
CLIENT_URL=http://localhost:3000
```

> **Eslatma:** Stripe bo'lmasa ham buyurtma berish ishlaydi (manual rejim)
