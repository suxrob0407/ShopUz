const express = require('express');
const router  = express.Router();
const Cart    = require('../models/Cart');
const Product = require('../models/Product');
const { protect } = require('../middleware/authMiddleware');

// GET /api/cart — savatni olish
router.get('/', protect, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id })
      .populate('items.product', 'name images price stock');
    res.json(cart || { items: [], totalPrice: 0 });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/cart — mahsulot qo'shish
router.post('/', protect, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Mahsulot topilmadi' });
    if (product.stock < quantity) return res.status(400).json({ message: "Yetarli mahsulot yo'q" });

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = new Cart({ user: req.user._id, items: [] });

    const idx = cart.items.findIndex(i => i.product.toString() === productId);
    if (idx > -1) {
      cart.items[idx].quantity += quantity;  // FIX: += emas, += (qo'shiladi)
    } else {
      cart.items.push({ product: productId, quantity, price: product.price });
    }

    cart.calcTotal();
    await cart.save();
    res.json(cart);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/cart/:itemId — miqdorni o'zgartirish  (FIX: itemId ishlatiladi)
router.put('/:itemId', protect, async (req, res) => {
  try {
    const { quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Savat topilmadi' });

    const item = cart.items.id(req.params.itemId);
    if (!item) return res.status(404).json({ message: 'Element topilmadi' });

    if (quantity <= 0) {
      cart.items.pull(req.params.itemId);
    } else {
      item.quantity = quantity;
    }
    cart.calcTotal();
    await cart.save();
    res.json(cart);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/cart/:itemId — bitta elementni o'chirish  (FIX: itemId)
router.delete('/:itemId', protect, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Savat topilmadi' });
    cart.items.pull(req.params.itemId);
    cart.calcTotal();
    await cart.save();
    res.json(cart);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/cart — butun savatni tozalash
router.delete('/', protect, async (req, res) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], totalPrice: 0 });
    res.json({ message: 'Savat tozalandi' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
