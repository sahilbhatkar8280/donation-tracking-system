// server.js - Main Express Server
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

dotenv.config();

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());

// ─── MongoDB Connection ─────────────────────────────────────────────────────
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err));

// ─── Schemas ────────────────────────────────────────────────────────────────

const campaignSchema = new mongoose.Schema({
  contractCampaignId: { type: Number, required: true, unique: true },
  title:              { type: String, required: true },
  description:        { type: String, required: true },
  goalAmount:         { type: String, required: true },   // stored in ETH string
  imageUrl:           { type: String, default: '' },
  category:           { type: String, default: 'General' },
  createdBy:          { type: String, required: true },   // wallet address
  createdAt:          { type: Date, default: Date.now },
  isActive:           { type: Boolean, default: true },
});

const donorSchema = new mongoose.Schema({
  walletAddress: { type: String, required: true, unique: true },
  name:          { type: String, default: 'Anonymous' },
  email:         { type: String, default: '' },
  totalDonated:  { type: String, default: '0' },           // in ETH
  joinedAt:      { type: Date, default: Date.now },
});

const adminSchema = new mongoose.Schema({
  username:     { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  walletAddress:{ type: String, required: true },
  createdAt:    { type: Date, default: Date.now },
});

const Campaign = mongoose.model('Campaign', campaignSchema);
const Donor    = mongoose.model('Donor',    donorSchema);
const Admin    = mongoose.model('Admin',    adminSchema);

// ─── Auth Middleware ─────────────────────────────────────────────────────────

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    req.admin = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// ─── Admin Auth Routes ───────────────────────────────────────────────────────

// POST /api/admin/register  — first-time setup only
app.post('/api/admin/register', async (req, res) => {
  try {
    const { username, password, walletAddress } = req.body;
    if (!username || !password || !walletAddress)
      return res.status(400).json({ error: 'All fields required' });

    const exists = await Admin.findOne({ username });
    if (exists) return res.status(409).json({ error: 'Admin already exists' });

    const passwordHash = await bcrypt.hash(password, 12);
    const admin = await Admin.create({ username, passwordHash, walletAddress });
    res.status(201).json({ message: 'Admin created', id: admin._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/admin/login
app.post('/api/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const admin = await Admin.findOne({ username });
    if (!admin) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: admin._id, username: admin.username, walletAddress: admin.walletAddress },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    res.json({ token, walletAddress: admin.walletAddress });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Campaign Routes ─────────────────────────────────────────────────────────

// GET /api/campaigns — get all campaigns
app.get('/api/campaigns', async (req, res) => {
  try {
    const campaigns = await Campaign.find().sort({ createdAt: -1 });
    res.json(campaigns);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/campaigns/:id — get single campaign
app.get('/api/campaigns/:id', async (req, res) => {
  try {
    const campaign = await Campaign.findOne({ contractCampaignId: req.params.id });
    if (!campaign) return res.status(404).json({ error: 'Campaign not found' });
    res.json(campaign);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/campaigns — create campaign metadata (admin only)
app.post('/api/campaigns', authMiddleware, async (req, res) => {
  try {
    const { contractCampaignId, title, description, goalAmount, imageUrl, category } = req.body;
    if (!contractCampaignId || !title || !description || !goalAmount)
      return res.status(400).json({ error: 'Missing required fields' });

    const campaign = await Campaign.create({
      contractCampaignId,
      title,
      description,
      goalAmount,
      imageUrl: imageUrl || '',
      category: category || 'General',
      createdBy: req.admin.walletAddress,
    });
    res.status(201).json(campaign);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/campaigns/:id — update campaign status (admin only)
app.patch('/api/campaigns/:id', authMiddleware, async (req, res) => {
  try {
    const campaign = await Campaign.findOneAndUpdate(
      { contractCampaignId: req.params.id },
      { $set: req.body },
      { new: true }
    );
    if (!campaign) return res.status(404).json({ error: 'Campaign not found' });
    res.json(campaign);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Donor Routes ────────────────────────────────────────────────────────────

// GET /api/donors — get all donors
app.get('/api/donors', async (req, res) => {
  try {
    const donors = await Donor.find().select('-email').sort({ totalDonated: -1 });
    res.json(donors);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/donors — upsert donor profile
app.post('/api/donors', async (req, res) => {
  try {
    const { walletAddress, name, email } = req.body;
    if (!walletAddress) return res.status(400).json({ error: 'walletAddress required' });

    const donor = await Donor.findOneAndUpdate(
      { walletAddress: walletAddress.toLowerCase() },
      { $set: { name: name || 'Anonymous', email: email || '' } },
      { upsert: true, new: true }
    );
    res.json(donor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Stats Route ─────────────────────────────────────────────────────────────

// GET /api/stats — aggregated stats
app.get('/api/stats', async (req, res) => {
  try {
    const totalCampaigns = await Campaign.countDocuments();
    const activeCampaigns = await Campaign.countDocuments({ isActive: true });
    const totalDonors = await Donor.countDocuments();
    res.json({ totalCampaigns, activeCampaigns, totalDonors });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Health Check ────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

// ─── Start Server ────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
