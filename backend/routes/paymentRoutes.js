const express = require('express');
const router  = express.Router();
const Order   = require('../models/Order');
const { protect } = require('../middleware/authMiddleware');

// Stripe faqat key bo'lsagina yuklanadi
const getStripe = () => {
  if (!process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY.startsWith('sk_test_your')) {
    return null;
  }
  return require('stripe')(process.env.STRIPE_SECRET_KEY);
};

// GET /api/payment/config — frontend uchun Stripe public key
router.get('/config', protect, (req, res) => {
  res.json({
    stripePublicKey: process.env.STRIPE_PUBLIC_KEY || '',
    currency: 'usd',
  });
});

// POST /api/payment/create-intent — Stripe PaymentIntent yaratish
router.post('/create-intent', protect, async (req, res) => {
  try {
    const stripe = getStripe();
    if (!stripe) return res.status(400).json({ message: 'Stripe sozlanmagan. .env ga STRIPE_SECRET_KEY qo\'shing.' });

    const { orderId } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Buyurtma topilmadi' });
    if (order.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Ruxsat yo'q" });

    const paymentIntent = await stripe.paymentIntents.create({
      amount:   Math.round(order.totalPrice * 100),
      currency: 'usd',
      metadata: { orderId: order._id.toString(), userId: req.user._id.toString() },
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/payment/confirm — to'lovni tasdiqlash
router.post('/confirm', protect, async (req, res) => {
  try {
    const stripe = getStripe();
    if (!stripe) return res.status(400).json({ message: 'Stripe sozlanmagan' });

    const { orderId, paymentIntentId } = req.body;
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== 'succeeded')
      return res.status(400).json({ message: "To'lov muvaffaqiyatsiz" });

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Buyurtma topilmadi' });

    order.isPaid  = true;
    order.paidAt  = Date.now();
    order.status  = 'paid';
    order.paymentResult = { id: paymentIntent.id, status: paymentIntent.status, email: paymentIntent.receipt_email };

    const updated = await order.save();
    res.json(updated);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/payment/:orderId/pay — manual to'landi deb belgilash (test uchun)
router.put('/:orderId/pay', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ message: 'Buyurtma topilmadi' });
    if (order.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Ruxsat yo'q" });

    order.isPaid  = true;
    order.paidAt  = Date.now();
    order.status  = 'paid';
    order.paymentResult = {
      id:     req.body.id || 'manual',
      status: 'succeeded',
      email:  req.body.payer?.email_address || '',
    };

    const updated = await order.save();
    res.json(updated);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/payment/webhook — Stripe webhook
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const stripe = getStripe();
  if (!stripe) return res.json({ received: true });

  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).send(`Webhook xatosi: ${err.message}`);
  }

  if (event.type === 'payment_intent.succeeded') {
    const intent = event.data.object;
    await Order.findByIdAndUpdate(intent.metadata.orderId, {
      isPaid: true, paidAt: new Date(), status: 'paid',
      paymentResult: { id: intent.id, status: intent.status },
    });
  }

  res.json({ received: true });
});

module.exports = router;
