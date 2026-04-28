const express = require('express')
const { chatsDb } = require('../utils/fileDb')
const { buildResponse } = require('../services/chatService')

const router = express.Router()

// Guest mode: optional auth
const optionalAuth = async (req, res, next) => {
  try {
    const header = req.headers.authorization
    if (header && header.startsWith('Bearer ')) {
      const jwt = require('jsonwebtoken')
      const token = header.split(' ')[1]
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'nutqai-secret-key-2024')
      const { usersDb } = require('../utils/fileDb')
      const user = usersDb.findOne({ _id: decoded.id })
      if (user) {
        const { password, ...safeUser } = user
        req.user = safeUser
      }
    }
  } catch {}
  next()
}

// ─── POST /api/chat/message ───
router.post('/message', optionalAuth, async (req, res) => {
  try {
    const { message, language, chatId } = req.body

    if (!message?.trim()) {
      return res.status(400).json({ success: false, message: 'الرسالة فارغة' })
    }

    const lang = language || req.user?.language || 'ar'
    const userId = req.user?._id || 'guest'

    // Find or create chat
    let chat
    if (chatId) {
      chat = chatsDb.findOne(chatId)
    }
    if (!chat) {
      chat = chatsDb.findToday(userId)
    }
    if (!chat) {
      chat = chatsDb.create({
        user: userId,
        language: lang,
        messages: [],
      })
    }

    // Add user message
    const userMsg = { role: 'user', content: message, createdAt: new Date().toISOString() }
    chat.messages.push(userMsg)

    // Get user's actual progress for personalized responses
    const { progressDb } = require('../utils/fileDb')
    const progress = progressDb.findOne({ user: userId })
    
    const context = {
      difficultLetters: progress?.letterStats
        ?.filter(l => l.avgScore < 70)
        ?.sort((a, b) => a.avgScore - b.avgScore)
        ?.slice(0, 5)
        ?.map(l => l.letter) || [],
      recentAccuracy: progress?.overallAccuracy || 0,
      totalSessions: progress?.totalSessions || 0,
      totalRecordings: progress?.totalRecordings || 0,
    }
    
    // Build AI response with real context
    const aiReply = buildResponse(message, lang, context)

    // Save AI reply
    const aiMsg = { role: 'assistant', content: aiReply, createdAt: new Date().toISOString() }
    chat.messages.push(aiMsg)
    chatsDb.update(chat._id, { messages: chat.messages })

    res.json({
      success: true,
      reply: aiReply,
      chatId: chat._id,
    })
  } catch (err) {
    console.error('Chat error:', err)
    res.status(500).json({ success: false, message: 'خطأ في المحادثة — حاول لاحقاً' })
  }
})

// ─── GET /api/chat/history ───
router.get('/history', optionalAuth, async (req, res) => {
  try {
    const userId = req.user?._id || 'guest'
    let chats = chatsDb.findAll().filter(c => c.user === userId)
    chats = chats.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10)
    res.json({ success: true, data: chats })
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطأ في جلب المحادثات' })
  }
})

// ─── GET /api/chat/:chatId ───
router.get('/:chatId', optionalAuth, async (req, res) => {
  try {
    const chat = chatsDb.findOne(req.params.chatId)
    if (!chat) return res.status(404).json({ success: false, message: 'المحادثة غير موجودة' })
    res.json({ success: true, data: chat })
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطأ في جلب المحادثة' })
  }
})

module.exports = router

