const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Foydalanuvchini tekshirish
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select("-password");
      return next();
    } catch {
      return res.status(401).json({ message: "Token yaroqsiz" });
    }
  }

  if (!token) {
    return res
      .status(401)
      .json({ message: "Token topilmadi, kirish taqiqlangan" });
  }
};

// Admin tekshirish
const admin = (req, res, next) => {
  if (req.user && req.user.role === "admin") return next();
  res.status(403).json({ message: "Faqat adminlar uchun" });
};

module.exports = { protect, admin };
