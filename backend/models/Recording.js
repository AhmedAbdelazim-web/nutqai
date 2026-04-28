const mongoose = require('mongoose')

const recordingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  // The target text the user was asked to pronounce
  targetText: {
    type: String,
    required: true,
    trim: true,
  },
  targetLanguage: {
    type: String,
    enum: ['ar', 'en'],
    default: 'ar',
  },
  exerciseType: {
    type: String,
    enum: ['letters', 'words', 'sentences', 'story', 'repeat', 'game', 'free'],
    default: 'words',
  },
  // Storage
  audioUrl: {
    type: String,  // Firebase Storage URL
    default: null,
  },
  localPath: {
    type: String,  // Temp local path (before Firebase upload)
    default: null,
  },
  duration: {
    type: Number,  // seconds
    default: null,
  },
  // Transcription (Whisper)
  transcription: {
    text:       { type: String, default: null },
    confidence: { type: Number, default: null },
    processedAt:{ type: Date,   default: null },
  },
  // Pronunciation analysis (Azure)
  analysis: {
    accuracyScore:    { type: Number, default: null },  // 0-100
    fluencyScore:     { type: Number, default: null },  // 0-100
    completenessScore:{ type: Number, default: null },  // 0-100
    pronunciationScore:{ type: Number, default: null }, // 0-100
    words: [{
      word:      String,
      score:     Number,
      errorType: { type: String, enum: ['None', 'Omission', 'Insertion', 'Mispronunciation'], default: 'None' },
    }],
    feedback:    { type: String, default: null },  // AI-generated tip
    processedAt: { type: Date,   default: null },
  },
  status: {
    type: String,
    enum: ['pending', 'transcribed', 'analyzed', 'failed'],
    default: 'pending',
  },
}, { timestamps: true })

// ── Indexes ──
recordingSchema.index({ user: 1, createdAt: -1 })
recordingSchema.index({ user: 1, exerciseType: 1 })

module.exports = mongoose.model('Recording', recordingSchema)
