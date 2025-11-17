import express from 'express';
import { authMiddleware, attachUser } from '../middleware/auth.js';
import { User } from '../models/User.js';

const router = express.Router();

router.get('/me', authMiddleware, attachUser, (req, res) => {
  if (!req.user) return res.status(404).json({ error: 'User not found' });
  res.json({ id: req.user._id, mobile: req.user.mobile, name: req.user.name, online: req.user.online });
});

router.get('/search', authMiddleware, async (req, res) => {
  const { mobile } = req.query;
  if (!mobile) return res.json([]);
  const users = await User.find({ mobile: new RegExp(mobile) }).limit(10);
  res.json(users.map(u => ({ id: u._id, mobile: u.mobile, name: u.name })));
});

export default router;