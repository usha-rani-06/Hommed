require('dotenv').config();

const crypto = require('crypto');
const path = require('path');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Razorpay = require('razorpay');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'hommed-dev-secret-change-me';
const RAZORPAY_CURRENCY = process.env.RAZORPAY_CURRENCY || 'INR';

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.static(__dirname));

const productSeed = [
  { id: 'prod-honey', name: 'Hommed Natural Honey 100gm', price: 20.20, originalPrice: 24.99, rating: 4.8, image: 'honey dabba.png', category: 'honey', desc: 'Pure wild honey carefully sourced from local natural wildflower hives - unprocessed, rich, and wholesome.' },
  { id: 'prod-seeds', name: 'HOMMED Nutritious Seeds 200g', price: 14.90, originalPrice: 19.99, rating: 4.6, image: 'seeds.png', category: 'seeds', desc: 'A rich raw combination of pumpkin, sunflower, and flax seeds packing high daily plant protein and clean minerals.' },
  { id: 'prod-combo', name: 'HOMMED Wellness Combo Hamper', price: 55.00, originalPrice: 64.99, rating: 4.9, image: 'combo.png', category: 'combos', desc: 'Our premium corporate gift pack. Bundles wildflower organic honey jars, dried figs, and nutritious seed mixes.' },
  { id: 'prod-anjeer', name: 'HOMMED Dried Figs (Anjeer) 250g', price: 24.50, originalPrice: 29.99, rating: 4.7, image: 'anjeer.png', category: 'superfoods', desc: 'Premium quality soft sun-dried figs grown in our farm orchards. Extremely rich in fiber, minerals, and healthy sugars.' },
  { id: 'prod-saffron', name: 'HOMMED Saffron Infused Honey 250g', price: 32.00, originalPrice: 39.99, rating: 4.8, image: 'honey.png', category: 'honey', desc: 'Saffron threads infused into natural honey to deliver a warming luxury flavor profile and immunity support.' },
  { id: 'prod-honeycomb-tree', name: 'HOMMED Honeycomb Tree Nectar 500g', price: 75.00, originalPrice: 89.99, rating: 4.9, image: 'honey in tree.png', category: 'honey', desc: 'Raw visual masterpiece containing pure, fresh woodland honeycomb sections directly sliced from woodland bee colonies.' },
  { id: 'prod-jamun', name: 'HOMMED Jamun Herbal Honey 250g', price: 22.80, originalPrice: 28.00, rating: 4.7, image: 'honey.png', category: 'honey', desc: 'Sourced from organic Jamun orchards, this dark, bitter-sweet honey is known for its incredible low glycemic index.' },
  { id: 'prod-sunflower', name: 'HOMMED Roasted Sunflower Seeds 150g', price: 12.50, originalPrice: 15.99, rating: 4.5, image: 'seeds.png', category: 'seeds', desc: 'Gently dry-roasted sunflower seeds seasoned with organic sea salt, perfect as a crunchy superfood snack.' },
  { id: 'prod-pumpkin', name: 'HOMMED Raw Pumpkin Pepitas 150g', price: 13.80, originalPrice: 17.99, rating: 4.6, image: 'seeds.png', category: 'seeds', desc: 'Unsalted, raw green pumpkin seeds packing high natural magnesium, zinc, and essential fatty acids.' },
  { id: 'prod-almond-honey', name: 'HOMMED Almonds in Honey 300g', price: 28.00, originalPrice: 34.99, rating: 4.8, image: 'combo.png', category: 'combos', desc: 'Premium roasted almonds submerged in rich wildflower honey for a crunchy, healthy luxury treat.' },
  { id: 'prod-chia', name: 'HOMMED Organic Chia Seeds 250g', price: 16.00, originalPrice: 19.99, rating: 4.7, image: 'seeds.png', category: 'superfoods', desc: 'Raw, high-fiber organic black chia seeds. Perfect for overnight puddings, shakes, or yogurt toppings.' },
  { id: 'prod-combo-duet', name: 'HOMMED Honey & Fig Duet', price: 38.00, originalPrice: 45.00, rating: 4.8, image: 'combo.png', category: 'combos', desc: 'A sophisticated duet pairing our signature wildflower honey jar alongside premium sun-dried figs in a luxury gold box.' }
];

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  phone: { type: String, default: '' },
  address: { type: String, default: '' },
  newsletter: { type: Boolean, default: true },
  smsNotification: { type: Boolean, default: false },
  cookiesAccepted: { type: Boolean, default: true },
  personalizedRecs: { type: Boolean, default: true }
}, { timestamps: true });

const productSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: String,
  price: Number,
  originalPrice: Number,
  rating: Number,
  image: String,
  category: String,
  desc: String
}, { timestamps: true });

const orderItemSchema = new mongoose.Schema({
  productId: String,
  name: String,
  price: Number,
  qty: Number,
  image: String
}, { _id: false });

const orderSchema = new mongoose.Schema({
  publicId: { type: String, required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  customer: {
    name: String,
    email: String,
    phone: String,
    address: String
  },
  items: [orderItemSchema],
  subtotal: Number,
  discount: Number,
  shipping: Number,
  tax: Number,
  total: Number,
  currency: { type: String, default: RAZORPAY_CURRENCY },
  status: { type: String, default: 'created' },
  razorpayOrderId: String,
  razorpayPaymentId: String,
  razorpaySignature: String
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
const Product = mongoose.model('Product', productSchema);
const Order = mongoose.model('Order', orderSchema);
const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const razorpay = process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
  ? new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    })
  : null;

function signUser(user) {
  return jwt.sign({ sub: user._id.toString(), email: user.email }, JWT_SECRET, { expiresIn: '7d' });
}

function serializeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone,
    address: user.address,
    newsletter: user.newsletter,
    smsNotification: user.smsNotification,
    cookiesAccepted: user.cookiesAccepted,
    personalizedRecs: user.personalizedRecs,
    isLoggedIn: true
  };
}

async function authOptional(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return next();
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = await User.findById(payload.sub);
  } catch (_err) {
    req.user = null;
  }
  next();
}

async function authRequired(req, res, next) {
  await authOptional(req, res, () => {});
  if (!req.user) {
    return res.status(401).json({ message: 'Please log in again.' });
  }
  next();
}

function calculateTotals(items, couponCode) {
  let subtotal = 0;
  let bulkDiscount = 0;

  items.forEach((item) => {
    const lineTotal = item.price * item.qty;
    subtotal += lineTotal;
    if (item.qty >= 3) bulkDiscount += lineTotal * 0.10;
    else if (item.qty === 2) bulkDiscount += lineTotal * 0.05;
  });

  const afterBulk = subtotal - bulkDiscount;
  const couponDiscount = String(couponCode || '').trim().toUpperCase() === 'HONEY10' ? afterBulk * 0.10 : 0;
  const taxableAmount = afterBulk - couponDiscount;
  const shipping = taxableAmount >= 50 ? 0 : 5;
  const tax = taxableAmount * 0.05;
  const total = taxableAmount + shipping + tax;

  return {
    subtotal: roundMoney(subtotal),
    discount: roundMoney(bulkDiscount + couponDiscount),
    shipping: roundMoney(shipping),
    tax: roundMoney(tax),
    total: roundMoney(total)
  };
}

function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function publicOrderId() {
  return `HM-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 9000 + 1000)}`;
}

function formatOrder(order) {
  return {
    id: `#${order.publicId}`,
    date: new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(order.createdAt),
    total: `${order.currency} ${order.total.toFixed(2)}`,
    status: order.status === 'paid' ? 'processing' : order.status,
    items: order.items.map((item) => ({
      name: item.name,
      price: item.price,
      qty: item.qty,
      image: item.image
    }))
  };
}

// Lazily connect to MongoDB and seed products once per cold start.
// Cached so concurrent serverless invocations share a single connection.
let dbReady = null;
function connectDB() {
  if (dbReady) return dbReady;
  dbReady = (async () => {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hommed');
    await Product.bulkWrite(productSeed.map((product) => ({
      updateOne: {
        filter: { id: product.id },
        update: { $set: product },
        upsert: true
      }
    })));
  })().catch((err) => {
    dbReady = null; // allow a retry on the next request
    throw err;
  });
  return dbReady;
}

// Ensure the database is connected before handling any /api request.
app.use('/api', ah(async (_req, _res, next) => {
  await connectDB();
  next();
}));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, mongo: mongoose.connection.readyState === 1, razorpay: Boolean(razorpay) });
});

app.get('/api/products', ah(async (_req, res) => {
  const products = await Product.find().sort({ createdAt: 1 }).lean();
  res.json({ products });
}));

app.post('/api/auth/signup', ah(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({ message: 'Name, valid email, and 6+ character password are required.' });
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) return res.status(409).json({ message: 'An account already exists with this email.' });

  const user = await User.create({
    name,
    email,
    passwordHash: await bcrypt.hash(password, 12),
    phone: '',
    address: ''
  });

  res.status(201).json({ token: signUser(user), user: serializeUser(user) });
}));

app.post('/api/auth/login', ah(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email || '').toLowerCase() });
  if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }
  res.json({ token: signUser(user), user: serializeUser(user) });
}));

app.put('/api/me', authRequired, ah(async (req, res) => {
  const allowed = ['name', 'email', 'phone', 'address', 'newsletter', 'smsNotification', 'cookiesAccepted', 'personalizedRecs'];
  allowed.forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(req.body, key)) req.user[key] = req.body[key];
  });
  await req.user.save();
  res.json({ user: serializeUser(req.user) });
}));

app.get('/api/orders', authRequired, ah(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ orders: orders.map(formatOrder) });
}));

app.post('/api/orders/razorpay', authOptional, ah(async (req, res) => {
  if (!razorpay) {
    return res.status(500).json({ message: 'Razorpay keys are not configured on the server.' });
  }

  const { items = [], customer = {}, couponCode = '' } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Cart is empty.' });
  }
  if (!customer.name || !customer.email || !customer.address) {
    return res.status(400).json({ message: 'Shipping name, email, and address are required.' });
  }

  const productIds = items.map((item) => item.id || item.productId);
  const products = await Product.find({ id: { $in: productIds } }).lean();
  const productById = new Map(products.map((product) => [product.id, product]));

  const normalizedItems = items.map((item) => {
    const product = productById.get(item.id || item.productId);
    if (!product) throw new Error(`Unknown product: ${item.id || item.productId}`);
    const qty = Math.max(1, Math.min(99, Number.parseInt(item.qty, 10) || 1));
    return {
      productId: product.id,
      name: product.name,
      price: product.price,
      qty,
      image: product.image
    };
  });

  const totals = calculateTotals(normalizedItems, couponCode);
  const order = await Order.create({
    publicId: publicOrderId(),
    user: req.user ? req.user._id : undefined,
    customer,
    items: normalizedItems,
    ...totals,
    currency: RAZORPAY_CURRENCY,
    status: 'created'
  });

  const razorpayOrder = await razorpay.orders.create({
    amount: Math.round(totals.total * 100),
    currency: RAZORPAY_CURRENCY,
    receipt: order.publicId,
    notes: {
      hommedOrderId: order.publicId,
      customerEmail: customer.email
    }
  });

  order.razorpayOrderId = razorpayOrder.id;
  await order.save();

  res.status(201).json({
    key: process.env.RAZORPAY_KEY_ID,
    orderId: order._id.toString(),
    publicId: order.publicId,
    razorpayOrderId: razorpayOrder.id,
    amount: razorpayOrder.amount,
    currency: razorpayOrder.currency,
    total: totals.total
  });
}));

app.post('/api/orders/verify-payment', authOptional, ah(async (req, res) => {
  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  const order = await Order.findById(orderId);
  if (!order) return res.status(404).json({ message: 'Order not found.' });

  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expected !== razorpay_signature || order.razorpayOrderId !== razorpay_order_id) {
    order.status = 'payment_failed';
    await order.save();
    return res.status(400).json({ message: 'Payment verification failed.' });
  }

  order.status = 'paid';
  order.razorpayPaymentId = razorpay_payment_id;
  order.razorpaySignature = razorpay_signature;
  if (req.user && !order.user) order.user = req.user._id;
  await order.save();

  res.json({ order: formatOrder(order) });
}));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: err.message || 'Server error.' });
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Run a normal long-lived server only when executed directly (local dev).
// On Vercel the exported app is invoked as a serverless function instead.
if (require.main === module) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`HOMMED store running at http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start HOMMED server:', err);
      process.exit(1);
    });
}

module.exports = app;
