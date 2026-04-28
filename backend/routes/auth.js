const express = require('express')
const jwt     = require('jsonwebtoken')
const bcrypt  = require('bcryptjs')
const { body, validationResult } = require('express-validator')
const { usersDb, progressDb } = require('../utils/fileDb')
const authMiddleware = require('../middleware/auth')

const router = express.Router()

const JWT_SECRET = process.env.JWT_SECRET || 'nutqai-secret-key-2024'

const signToken = id =>
  jwt.sign({ id }, JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' })

const toSafeObject = (user) => {
  const { password, ...safe } = user
  return safe
}

// ─── POST /api/auth/register ───
router.post('/register', [
  body('name').trim().isLength({ min: 2 }).withMessage('الاسم قصير جداً'),
  body('email').isEmail().withMessage('بريد إلكتروني غير صالح'),
  body('password').isLength({ min: 6 }).withMessage('كلمة المرور قصيرة جداً'),
  body('role').optional().isIn(['child', 'adult', 'therapist']),
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg })
    }

    const { name, email, password, role, language } = req.body

    const existing = usersDb.findOne({ email: email.toLowerCase() })
    if (existing) {
      return res.status(409).json({ success: false, message: 'البريد الإلكتروني مستخدم بالفعل' })
    }

    const hashedPassword = await bcrypt.hash(password, 12)
    const user = usersDb.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role || 'adult',
      language: language || 'ar',
      points: 0,
      level: 'beginner',
      streak: { current: 0, best: 0, lastDate: null },
      badges: [],
      isActive: true,
    })

    // Create empty progress record
    progressDb.create({
      user: user._id,
      totalSessions: 0,
      totalMinutes: 0,
      totalRecordings: 0,
      overallAccuracy: 0,
      weeklyStats: [],
      letterStats: [],
      recentSessions: [],
      badgesEarned: [],
    })

    const token = signToken(user._id)
    res.status(201).json({ success: true, token, user: toSafeObject(user) })
  } catch (err) {
    console.error('Register error:', err)
    res.status(500).json({ success: false, message: 'خطأ في إنشاء الحساب' })
  }
})

// ─── POST /api/auth/login ───
router.post('/login', [
  body('email').isEmail().withMessage('بريد إلكتروني غير صالح'),
  body('password').notEmpty().withMessage('كلمة المرور مطلوبة'),
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg })
    }

    const { email, password } = req.body
    const user = usersDb.findOne({ email: email.toLowerCase() })

    if (!user) {
      return res.status(401).json({ success: false, message: 'بيانات الدخول غير صحيحة' })
    }

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) {
      return res.status(401).json({ success: false, message: 'بيانات الدخول غير صحيحة' })
    }

    if (user.isActive === false) {
      return res.status(403).json({ success: false, message: 'الحساب محظور' })
    }

    const token = signToken(user._id)
    res.json({ success: true, token, user: toSafeObject(user) })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ success: false, message: 'خطأ في تسجيل الدخول' })
  }
})

// ─── GET /api/auth/me ───
router.get('/me', authMiddleware, async (req, res) => {
  res.json({ success: true, user: req.user })
})

// ─── PATCH /api/auth/profile ───
router.patch('/profile', authMiddleware, async (req, res) => {
  try {
    const allowed = ['name', 'language', 'avatar']
    const updates = {}
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k] })

    const user = usersDb.update(req.user._id, updates)
    res.json({ success: true, user: toSafeObject(user) })
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطأ في تحديث الملف الشخصي' })
  }
})

module.exports = router

