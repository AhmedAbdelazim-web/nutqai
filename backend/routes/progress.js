const express   = require('express')
const { progressDb, usersDb, recordingsDb } = require('../utils/fileDb')

const router = express.Router()

// Optional auth for guest mode
const optionalAuth = async (req, res, next) => {
  try {
    const header = req.headers.authorization
    if (header && header.startsWith('Bearer ')) {
      const jwt = require('jsonwebtoken')
      const token = header.split(' ')[1]
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'nutqai-secret-key-2024')
      const user = usersDb.findOne({ _id: decoded.id })
      if (user) {
        const { password, ...safeUser } = user
        req.user = safeUser
      }
    }
  } catch {}
  next()
}

// ─── GET /api/progress ───
router.get('/', optionalAuth, async (req, res) => {
  try {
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

    // Calculate real stats from recordings
    const recordings = recordingsDb.findAll().filter(r => r.user === userId)
    if (recordings.length > 0) {
      const avgAccuracy = Math.round(recordings.reduce((sum, r) => sum + (r.analysis?.accuracyScore || 0), 0) / recordings.length)
      progress.totalRecordings = recordings.length
      progress.overallAccuracy = avgAccuracy
      
      // Update letter stats
      const letterMap = {}
      recordings.forEach(r => {
        const text = r.targetText || ''
        const letters = text.split('').filter(l => /[\u0600-\u06FF]/.test(l))
        letters.forEach(l => {
          if (!letterMap[l]) letterMap[l] = { letter: l, attempts: 0, totalScore: 0, bestScore: 0 }
          letterMap[l].attempts++
          letterMap[l].totalScore += r.analysis?.accuracyScore || 50
          if ((r.analysis?.accuracyScore || 50) > letterMap[l].bestScore) {
            letterMap[l].bestScore = r.analysis?.accuracyScore || 50
          }
        })
      })
      
      progress.letterStats = Object.values(letterMap).map(l => ({
        letter: l.letter,
        attempts: l.attempts,
        avgScore: Math.round(l.totalScore / l.attempts),
        bestScore: l.bestScore,
        lastTrained: new Date().toISOString(),
      }))
    }

    res.json({ success: true, data: progress })
  } catch (err) {
    console.error('Progress error:', err)
    res.status(500).json({ success: false, message: 'خطأ في جلب بيانات التقدم' })
  }
})

// ─── POST /api/progress/session ───
router.post('/session', optionalAuth, async (req, res) => {
  try {
    const userId = req.user?._id || 'guest'
    const {
      exerciseType,
      duration,
      recordings,
      avgAccuracy,
      avgFluency,
      letterResults,
    } = req.body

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

    const pointsEarned = Math.round((avgAccuracy || 0) * 0.5 + (duration || 0) * 2)

    progress.totalSessions += 1
    progress.totalMinutes += duration || 0
    progress.totalRecordings += recordings || 0

    const prev = progress.overallAccuracy * (progress.totalSessions - 1)
    progress.overallAccuracy = progress.totalSessions > 1 
      ? Math.round((prev + (avgAccuracy || 0)) / progress.totalSessions)
      : (avgAccuracy || 0)

    progress.recentSessions.unshift({
      date: new Date().toISOString(),
      exerciseType,
      duration: duration || 0,
      recordings: recordings || 0,
      avgAccuracy: avgAccuracy || 0,
      avgFluency: avgFluency || 0,
      pointsEarned,
    })
    if (progress.recentSessions.length > 20) progress.recentSessions.pop()

    // Update letter stats
    if (Array.isArray(letterResults)) {
      letterResults.forEach(({ letter, score }) => {
        let stat = progress.letterStats.find(l => l.letter === letter)
        if (!stat) {
          progress.letterStats.push({ letter, attempts: 1, avgScore: score, bestScore: score, lastTrained: new Date().toISOString() })
        } else {
          stat.avgScore = Math.round((stat.avgScore * stat.attempts + score) / (stat.attempts + 1))
          stat.attempts += 1
          if (score > stat.bestScore) stat.bestScore = score
          stat.lastTrained = new Date().toISOString()
        }
      })
    }

    progressDb.update(progress._id, progress)

    // Badges
    const badges = []
    if (progress.totalSessions === 1) badges.push({ badge: 'first_session', label_ar: 'الجلسة الأولى', label_en: 'First Session' })
    if (progress.totalSessions === 10) badges.push({ badge: 'ten_sessions', label_ar: 'عشر جلسات', label_en: 'Ten Sessions' })
    if (pointsEarned >= 100) badges.push({ badge: 'high_score', label_ar: 'نقاط عالية', label_en: 'High Score' })

    const newBadges = badges.filter(b => !progress.badgesEarned.find(x => x.badge === b.badge))
    if (newBadges.length > 0) {
      newBadges.forEach(b => {
        progress.badgesEarned.push({ ...b, earnedAt: new Date().toISOString() })
      })
      progressDb.update(progress._id, progress)
    }

    res.json({
      success: true,
      pointsEarned,
      newBadges,
      totalSessions: progress.totalSessions,
      overallAccuracy: progress.overallAccuracy,
    })
  } catch (err) {
    console.error('Session error:', err)
    res.status(500).json({ success: false, message: 'خطأ في حفظ بيانات الجلسة' })
  }
})

// ─── GET /api/progress/leaderboard ───
router.get('/leaderboard', optionalAuth, async (req, res) => {
  try {
    const allProgress = require('../utils/fileDb').progressDb.findAll()
    const users = require('../utils/fileDb').usersDb.findAll()
    
    const leaderboard = users
      .filter(u => u.isActive !== false)
      .map(u => {
        const p = allProgress.find(pr => pr.user === u._id)
        return {
          name: u.name,
          points: u.points || 0,
          level: u.level || 'beginner',
          streak: u.streak?.current || 0,
          accuracy: p?.overallAccuracy || 0,
        }
      })
      .sort((a, b) => (b.points || 0) - (a.points || 0))
      .slice(0, 10)

    res.json({ success: true, data: leaderboard })
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطأ في جلب قائمة المتصدرين' })
  }
})

module.exports = router

