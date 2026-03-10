const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const { protect, admin } = require("../middleware/authMiddleware");

// @route  GET /api/products
// @desc   Barcha mahsulotlar (filter, pagination)
router.get("/", async (req, res) => {
  try {
    const pageSize = Number(req.query.limit) || 10;
    const page = Number(req.query.page) || 1;

    const keyword = req.query.search
      ? { name: { $regex: req.query.search, $options: "i" } }
      : {};
    const category = req.query.category ? { category: req.query.category } : {};

    const filter = { ...keyword, ...category };
    const count = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .sort({ createdAt: -1 })
      .limit(pageSize)
      .skip(pageSize * (page - 1));

    res.json({
      products,
      page,
      pages: Math.ceil(count / pageSize),
      total: count,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  GET /api/products/:id
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product)
      return res.status(404).json({ message: "Mahsulot topilmadi" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  POST /api/products  (admin)
router.post("/", protect, admin, async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// @route  PUT /api/products/:id  (admin)
router.put("/:id", protect, admin, async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!product)
      return res.status(404).json({ message: "Mahsulot topilmadi" });
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// @route  DELETE /api/products/:id  (admin)
router.delete("/:id", protect, admin, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product)
      return res.status(404).json({ message: "Mahsulot topilmadi" });
    res.json({ message: "Mahsulot o'chirildi" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @route  POST /api/products/:id/reviews
router.post("/:id/reviews", protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product)
      return res.status(404).json({ message: "Mahsulot topilmadi" });

    const alreadyReviewed = product.reviews.find(
      (r) => r.user.toString() === req.user._id.toString(),
    );
    if (alreadyReviewed)
      return res
        .status(400)
        .json({ message: "Siz allaqachon sharh qoldirdingiz" });

    const review = {
      user: req.user._id,
      name: req.user.name,
      rating: Number(req.body.rating),
      comment: req.body.comment,
    };
    product.reviews.push(review);
    product.numReviews = product.reviews.length;
    product.rating =
      product.reviews.reduce((a, r) => a + r.rating, 0) /
      product.reviews.length;

    await product.save();
    res.status(201).json({ message: "Sharh qo'shildi" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
