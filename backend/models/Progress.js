const mongoose = require('mongoose')

const sessionSchema = new mongoose.Schema({
  date:         { type: Date,   default: Date.now },
  exerciseType: { type: String },
  duration:     { type: Number },          // minutes
  recordings:   { type: Number, default: 0 },
  avgAccuracy:  { type: Number, default: 0 },
  avgFluency:   { type: Number, default: 0 },
  pointsEarned: { type: Number, default: 0 },
}, { _id: false })

const letterStatSchema = new mongoose.Schema({
  letter:     { type: String, required: true },
  attempts:   { type: Number, default: 0 },
  avgScore:   { type: Number, default: 0 },
  bestScore:  { type: Number, default: 0 },
  lastTrained:{ type: Date,   default: null },
}, { _id: false })

const progressSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  totalSessions:  { type: Number, default: 0 },
  totalMinutes:   { type: Number, default: 0 },
  totalRecordings:{ type: Number, default: 0 },
  overallAccuracy:{ type: Number, default: 0 },

  // Weekly breakdown (last 8 weeks)
  weeklyStats: [{
    week:        Date,
    sessions:    Number,
    avgAccuracy: Number,
    minutes:     Number,
  }],

  // Per-letter performance
  letterStats: [letterStatSchema],

  // Recent sessions (last 20)
  recentSessions: [sessionSchema],

  // Achievements
  badgesEarned: [{
    badge:     String,
    earnedAt:  Date,
    label_ar:  String,
    label_en:  String,
  }],
}, { timestamps: true })

// ── Helper: add a session ──
progressSchema.methods.addSession = function (sessionData) {
  this.totalSessions  += 1
  this.totalMinutes   += (sessionData.duration || 0)
  this.totalRecordings+= (sessionData.recordings || 0)

  // rolling average accuracy
  const prev = this.overallAccuracy * (this.totalSessions - 1)
  this.overallAccuracy = Math.round((prev + (sessionData.avgAccuracy || 0)) / this.totalSessions)

  this.recentSessions.unshift(sessionData)
  if (this.recentSessions.length > 20) this.recentSessions.pop()
}

// ── Helper: update letter stat ──
progressSchema.methods.updateLetter = function (letter, score) {
  let stat = this.letterStats.find(l => l.letter === letter)
  if (!stat) {
    this.letterStats.push({ letter, attempts: 1, avgScore: score, bestScore: score, lastTrained: new Date() })
  } else {
    stat.avgScore   = Math.round((stat.avgScore * stat.attempts + score) / (stat.attempts + 1))
    stat.attempts  += 1
    if (score > stat.bestScore) stat.bestScore = score
    stat.lastTrained = new Date()
  }
}

module.exports = mongoose.model('Progress', progressSchema)
