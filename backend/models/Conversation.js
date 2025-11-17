import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true }],
  lastMessageAt: { type: Date },
  lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' }
}, { timestamps: true });

// Removed explicit index call to avoid duplicate index warning (field already has index: true)

export const Conversation = mongoose.model('Conversation', conversationSchema);