const mongoose = require('mongoose')

const messageSchema = new mongoose.Schema({
  role:    { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  audioUrl:{ type: String, default: null },   // if user sent voice
}, { timestamps: true })

const chatSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  messages: [messageSchema],
  language: { type: String, enum: ['ar', 'en'], default: 'ar' },
  sessionDate: { type: Date, default: Date.now },
  summary: { type: String, default: null },   // AI-generated session summary
}, { timestamps: true })

chatSchema.index({ user: 1, createdAt: -1 })

module.exports = mongoose.model('Chat', chatSchema)
