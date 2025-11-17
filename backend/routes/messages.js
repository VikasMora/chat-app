import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { Message } from '../models/Message.js';
import { Conversation } from '../models/Conversation.js';

const router = express.Router();

router.post('/', authMiddleware, async (req, res) => {
  const { conversationId, text } = req.body;
  if (!conversationId || !text) return res.status(400).json({ error: 'Missing fields' });
  const message = await Message.create({ conversation: conversationId, sender: req.userId, text });
  await Conversation.findByIdAndUpdate(conversationId, { lastMessage: message._id, lastMessageAt: message.createdAt });
  req.app.get('io').to(conversationId).emit('message:new', {
    id: message._id,
    conversationId,
    sender: req.userId,
    text,
    createdAt: message.createdAt
  });
  res.json({ id: message._id });
});

router.post('/read', authMiddleware, async (req, res) => {
  const { conversationId } = req.body;
  await Message.updateMany({ conversation: conversationId, readBy: { $ne: req.userId } }, { $push: { readBy: req.userId } });
  req.app.get('io').to(conversationId).emit('message:read', { conversationId, userId: req.userId });
  res.json({ ok: true });
});

export default router;