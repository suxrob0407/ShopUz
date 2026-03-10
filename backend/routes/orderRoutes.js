const express = require('express');
const router  = express.Router();
const Order   = require('../models/Order');
const Cart    = require('../models/Cart');
const Product = require('../models/Product');
const { protect, admin } = require('../middleware/authMiddleware');

// POST /api/orders — yangi buyurtma
router.post('/', protect, async (req, res) => {
  try {
    const { shippingAddress, paymentMethod } = req.body;
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    if (!cart || cart.items.length === 0)
      return res.status(400).json({ message: "Savat bo'sh" });

    // FIX: USD narxlar ($10 shipping, 12% tax)
    const itemsPrice    = cart.totalPrice;
    const shippingPrice = itemsPrice > 100 ? 0 : 10;
    const taxPrice      = +(itemsPrice * 0.12).toFixed(2);
    const totalPrice    = +(itemsPrice + shippingPrice + taxPrice).toFixed(2);

    const order = await Order.create({
      user: req.user._id,
      items: cart.items.map(i => ({
        product:  i.product._id,
        name:     i.product.name,
        image:    i.product.images?.[0] || '',
        price:    i.price,
        quantity: i.quantity,
      })),
      shippingAddress,
      paymentMethod: paymentMethod || 'stripe',
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
    });

    // Stokni kamaytirish
    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.product._id, { $inc: { stock: -item.quantity } });
    }

    // Savatni tozalash
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], totalPrice: 0 });

    res.status(201).json(order);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/orders/my — foydalanuvchining buyurtmalari
router.get('/my', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/orders — barcha buyurtmalar (admin)
router.get('/', protect, admin, async (req, res) => {
  try {
    const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/orders/:id
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) return res.status(404).json({ message: 'Buyurtma topilmadi' });
    const isOwner = order.user._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin')
      return res.status(403).json({ message: "Ruxsat yo'q" });
    res.json(order);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/orders/:id/status (admin)
router.put('/:id/status', protect, admin, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Buyurtma topilmadi' });
    order.status = req.body.status;
    if (req.body.status === 'delivered') {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
    }
    await order.save();
    res.json(order);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
