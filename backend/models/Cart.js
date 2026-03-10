const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name:     { type: String },
  image:    { type: String },
  price:    { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1, default: 1 },
});

const cartSchema = new mongoose.Schema(
  {
    user:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items:      [cartItemSchema],
    totalPrice: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Jami narxni hisoblash
cartSchema.methods.calcTotal = function () {
  this.totalPrice = this.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
};

module.exports = mongoose.models.Cart || mongoose.model('Cart', cartSchema);
