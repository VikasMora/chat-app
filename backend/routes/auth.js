import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

const router = express.Router();

router.post('/signup', async (req, res) => {
  const { mobile, name, password } = req.body;
  if (!mobile || !name || !password) return res.status(400).json({ error: 'Missing fields' });
  // Normalize mobile: keep digits only to avoid formatting mismatches
  const cleanMobile = String(mobile).replace(/\D+/g, '').trim();
  if (!cleanMobile) return res.status(400).json({ error: 'Invalid mobile number' });

  // Debug info (will appear in server logs) to help investigate duplicate reports
  console.log('[signup] incoming mobile:', mobile, 'normalized:', cleanMobile);
  const exists = await User.findOne({ $or: [{ mobile: cleanMobile }, { mobileNumber: cleanMobile }] });
  console.log('[signup] exists:', !!exists, exists && (exists.mobile || exists.mobileNumber));
  if (exists) return res.status(409).json({ error: 'Mobile exists' });
  const passwordHash = await bcrypt.hash(password, 10);
  // create both `mobile` and `mobileNumber` to be compatible with any existing index
  let user;
  try {
    user = await User.create({ mobile: cleanMobile, mobileNumber: cleanMobile, name, passwordHash });
  } catch (err) {
    // handle duplicate key (e.g., existing unique index on mobileNumber)
    console.error('[signup] create error', err && err.message ? err.message : err);
    // include keyValue if available to show which field collided
    if (err && err.code === 11000) {
      return res.status(409).json({ error: 'Mobile already exists', details: err.keyValue || err.message });
    }
    // unexpected error -> log and return 500
    console.error('[signup] unexpected error', err);
    return res.status(500).json({ error: 'Server error', details: err.message || String(err) });
  }
  const token = jwt.sign({ sub: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user._id, mobile, name } });
});

router.post('/login', async (req, res) => {
  const { mobile, password } = req.body;
  const cleanMobile = String(mobile||'').trim();
  const user = await User.findOne({ $or: [{ mobile: cleanMobile }, { mobileNumber: cleanMobile }] });
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ sub: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user._id, mobile: user.mobile, name: user.name } });
});

export default router;