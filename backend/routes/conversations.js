import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { Conversation } from '../models/Conversation.js';
import { Message } from '../models/Message.js';

const router = express.Router();

router.post('/', authMiddleware, async (req, res) => {
  const { participantIds } = req.body;
  if (!participantIds || !participantIds.includes(req.userId)) participantIds.push(req.userId);
  let convo = await Conversation.findOne({ participants: { $all: participantIds, $size: participantIds.length } });
  if (!convo) {
    convo = await Conversation.create({ participants: participantIds });
  }
  res.json({ id: convo._id, participants: convo.participants });
});

router.get('/', authMiddleware, async (req, res) => {
  const convos = await Conversation.find({ participants: req.userId }).sort({ updatedAt: -1 }).populate('lastMessage');
  res.json(convos.map(c => ({
    id: c._id,
    participants: c.participants,
    lastMessage: c.lastMessage ? { text: c.lastMessage.text, at: c.lastMessage.createdAt } : null
  })));
});

router.get('/:id/messages', authMiddleware, async (req, res) => {
  const { id } = req.params;
  const msgs = await Message.find({ conversation: id }).sort({ createdAt: 1 }).limit(200);
  res.json(msgs.map(m => ({
    id: m._id,
    sender: m.sender,
    text: m.text,
    createdAt: m.createdAt,
    readBy: m.readBy
  })));
});

export default router;