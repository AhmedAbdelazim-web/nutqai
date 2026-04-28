const express   = require('express')
const fs        = require('fs')
const auth      = require('../middleware/auth')
const { recordingsDb } = require('../utils/fileDb')
const { analyzePronunciation } = require('../services/analysisService')

const router = express.Router()

// Guest mode: make auth optional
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

// ─── POST /api/analysis/transcribe/:recordingId ───
router.post('/transcribe/:recordingId', optionalAuth, async (req, res) => {
  try {
    const recording = recordingsDb.findOne(req.params.recordingId)
    if (!recording) {
      return res.status(404).json({ success: false, message: 'التسجيل غير موجود' })
    }

    res.json({
      success: true,
      transcription: recording.transcription?.text || '',
      recordingId: recording._id,
    })
  } catch (err) {
    console.error('Transcribe error:', err)
    res.status(500).json({ success: false, message: 'خطأ في تحويل الصوت إلى نص' })
  }
})

// ─── POST /api/analysis/pronunciation ───
router.post('/pronunciation', optionalAuth, async (req, res) => {
  try {
    const { recordingId } = req.body
    const recording = recordingsDb.findOne(recordingId)
    if (!recording) {
      return res.status(404).json({ success: false, message: 'التسجيل غير موجود' })
    }

    res.json({
      success: true,
      analysis: recording.analysis,
    })
  } catch (err) {
    console.error('Analysis error:', err)
    res.status(500).json({ success: false, message: 'خطأ في تحليل النطق' })
  }
})

module.exports = router

