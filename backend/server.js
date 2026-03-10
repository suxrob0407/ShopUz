const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// ─── Middleware ───────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Routes ───────────────────────────────────────────────
app.use('/api/auth',     require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/cart',     require('./routes/cartRoutes'));
app.use('/api/orders',   require('./routes/orderRoutes'));
app.use('/api/payment',  require('./routes/paymentRoutes'));

// ─── Health check ─────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ message: '🛒 E-commerce API ishlayapti!' });
});

// ─── Global error handler ─────────────────────────────────
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

// ─── MongoDB ulanish ──────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB ga ulandi');
    app.listen(process.env.PORT || 5000, () => {
      console.log(`🚀 Server ${process.env.PORT || 5000}-portda ishlamoqda`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB xatosi:', err.message);
    process.exit(1);
  });
