const mongoose = require('mongoose')
const bcrypt   = require('bcryptjs')

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'الاسم مطلوب'],
    trim: true,
    minlength: [2, 'الاسم قصير جداً'],
    maxlength: [60, 'الاسم طويل جداً'],
  },
  email: {
    type: String,
    required: [true, 'البريد الإلكتروني مطلوب'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'بريد إلكتروني غير صالح'],
  },
  password: {
    type: String,
    required: [true, 'كلمة المرور مطلوبة'],
    minlength: [6, 'كلمة المرور قصيرة جداً'],
    select: false,
  },
  role: {
    type: String,
    enum: ['child', 'adult', 'therapist'],
    default: 'adult',
  },
  language: {
    type: String,
    enum: ['ar', 'en'],
    default: 'ar',
  },
  avatar: {
    type: String,
    default: null,
  },
  // Gamification
  points: {
    type: Number,
    default: 0,
  },
  level: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner',
  },
  streak: {
    current: { type: Number, default: 0 },
    best:    { type: Number, default: 0 },
    lastDate:{ type: Date,   default: null },
  },
  badges: [{ type: String }],
  isActive: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true })

// ── Hash password before save ──
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

// ── Compare password ──
userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password)
}

// ── Safe output (remove password) ──
userSchema.methods.toSafeObject = function () {
  const obj = this.toObject()
  delete obj.password
  return obj
}

// ── Auto-update level based on points ──
userSchema.methods.updateLevel = function () {
  if (this.points >= 2000) this.level = 'advanced'
  else if (this.points >= 500) this.level = 'intermediate'
  else this.level = 'beginner'
}

// ── Update streak ──
userSchema.methods.updateStreak = function () {
  const today     = new Date().toDateString()
  const lastDate  = this.streak.lastDate
  const yesterday = new Date(Date.now() - 86400000).toDateString()

  if (!lastDate || lastDate.toDateString() === yesterday) {
    this.streak.current += 1
    if (this.streak.current > this.streak.best) this.streak.best = this.streak.current
  } else if (lastDate.toDateString() !== today) {
    this.streak.current = 1
  }
  this.streak.lastDate = new Date()
}

module.exports = mongoose.model('User', userSchema)
