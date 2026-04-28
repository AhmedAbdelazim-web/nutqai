const express   = require('express')
const fs        = require('fs')
const auth      = require('../middleware/auth')
const upload    = require('../middleware/upload')
const { recordingsDb, progressDb, usersDb } = require('../utils/fileDb')
const { analyzePronunciation, generateTranscription } = require('../services/analysisService')

const router = express.Router()

// Helper: update streak
function updateStreak(streak = {}) {
  const today = new Date().toDateString()
  const lastDate = streak.lastDate ? new Date(streak.lastDate).toDateString() : null
  const yesterday = new Date(Date.now() - 86400000).toDateString()
  
  let current = streak.current || 0
  let best = streak.best || 0
  
  if (lastDate === today) {
    // Already trained today
  } else if (lastDate === yesterday) {
    current += 1
  } else {
    current = 1
  }
  
  if (current > best) best = current
  
  return { current, best, lastDate: new Date().toISOString() }
}

// Guest mode: make auth optional for upload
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

// ─── POST /api/recordings/upload ───
router.post('/upload', optionalAuth, upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'لم يتم رفع ملف صوتي' })
    }

    const { targetText, exerciseType, targetLanguage } = req.body

    if (!targetText) {
      fs.unlinkSync(req.file.path)
      return res.status(400).json({ success: false, message: 'النص المستهدف مطلوب' })
    }

    // Auto-analyze after upload
    // Use real recognized text from speech recognition if available, otherwise generate simulation
    const recognizedText = req.body.recognizedText
    const transcribedText = recognizedText || generateTranscription(req.file.filename, targetText)
    const analysis = analyzePronunciation(targetText, transcribedText, targetLanguage || 'ar')

    const recording = recordingsDb.create({
      user: req.user?._id || null,
      targetText,
      exerciseType: exerciseType || 'words',
      targetLanguage: targetLanguage || 'ar',
      localPath: req.file.path,
      duration: req.body.duration || Math.floor(Math.random() * 10 + 3),
      transcription: {
        text: transcribedText,
        confidence: Math.round(analysis.accuracyScore),
        processedAt: new Date().toISOString(),
      },
      analysis,
      status: 'analyzed',
    })

    // Update user progress
    const userId = req.user?._id || 'guest'
    let progress = progressDb.findOne({ user: userId })
    if (!progress) {
      progress = progressDb.create({
        user: userId,
        totalSessions: 0,
        totalMinutes: 0,
        totalRecordings: 0,
        overallAccuracy: 0,
        weeklyStats: [],
        letterStats: [],
        recentSessions: [],
        badgesEarned: [],
      })
    }

    // Update stats
    progress.totalRecordings += 1
    const prevAccuracy = progress.overallAccuracy * (progress.totalRecordings - 1)
    progress.overallAccuracy = Math.round((prevAccuracy + analysis.accuracyScore) / progress.totalRecordings)

    // Update letter stats
    const textLetters = targetText.split('').filter(l => /[\u0600-\u06FF]/.test(l))
    textLetters.forEach(l => {
      let stat = progress.letterStats.find(s => s.letter === l)
      if (!stat) {
        progress.letterStats.push({
          letter: l,
          attempts: 1,
          avgScore: analysis.accuracyScore,
          bestScore: analysis.accuracyScore,
          lastTrained: new Date().toISOString(),
        })
      } else {
        stat.avgScore = Math.round((stat.avgScore * stat.attempts + analysis.accuracyScore) / (stat.attempts + 1))
        stat.attempts += 1
        if (analysis.accuracyScore > stat.bestScore) stat.bestScore = analysis.accuracyScore
        stat.lastTrained = new Date().toISOString()
      }
    })

    progressDb.update(progress._id, progress)

    // Update user points
    if (req.user?._id) {
      const user = usersDb.findOne({ _id: req.user._id })
      if (user) {
        const pointsEarned = Math.round(analysis.accuracyScore * 0.5 + 10)
        usersDb.update(user._id, {
          points: (user.points || 0) + pointsEarned,
          streak: updateStreak(user.streak),
        })
      }
    }

    res.status(201).json({
      success: true,
      message: 'تم رفع وتحليل الصوت بنجاح',
      recording: {
        id: recording._id,
        targetText: recording.targetText,
        status: recording.status,
        transcription: recording.transcription,
        analysis: recording.analysis,
        createdAt: recording.createdAt,
      },
    })
  } catch (err) {
    console.error('Upload error:', err)
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path)
    }
    res.status(500).json({ success: false, message: 'خطأ في رفع الصوت' })
  }
})

// ─── GET /api/recordings ───
router.get('/', optionalAuth, async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1
    const limit = parseInt(req.query.limit) || 10
    
    let recordings = recordingsDb.findAll()
    if (req.user) {
      recordings = recordings.filter(r => r.user === req.user._id)
    }
    
    const total = recordings.length
    const paginated = recordings
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice((page - 1) * limit, page * limit)

    res.json({
      success: true,
      data: paginated,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    })
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطأ في جلب التسجيلات' })
  }
})

// ─── GET /api/recordings/:id ───
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const recording = recordingsDb.findOne(req.params.id)
    if (!recording) {
      return res.status(404).json({ success: false, message: 'التسجيل غير موجود' })
    }
    res.json({ success: true, data: recording })
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطأ في جلب التسجيل' })
  }
})

// ─── DELETE /api/recordings/:id ───
router.delete('/:id', optionalAuth, async (req, res) => {
  try {
    const recording = recordingsDb.findOne(req.params.id)
    if (!recording) {
      return res.status(404).json({ success: false, message: 'التسجيل غير موجود' })
    }

    if (recording.localPath && fs.existsSync(recording.localPath)) {
      fs.unlinkSync(recording.localPath)
    }

    recordingsDb.delete(req.params.id)
    res.json({ success: true, message: 'تم حذف التسجيل' })
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطأ في حذف التسجيل' })
  }
})

module.exports = router

