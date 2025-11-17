import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

export function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: 'No token' });
  const token = header.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.sub;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

export async function attachUser(req, res, next) {
  if (!req.userId) return next();
  req.user = await User.findById(req.userId);
  next();
}