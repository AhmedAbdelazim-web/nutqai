require('dotenv').config()
const express    = require('express')
const cors       = require('cors')
const helmet     = require('helmet')
const morgan     = require('morgan')
const rateLimit  = require('express-rate-limit')
const path       = require('path')

const authRoutes       = require('./routes/auth')
const recordingRoutes  = require('./routes/recordings')
const analysisRoutes   = require('./routes/analysis')
const chatRoutes       = require('./routes/chat')
const progressRoutes   = require('./routes/progress')

const app  = express()
const PORT = process.env.PORT || 5000

// ── Security ──
app.use(helmet())
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}))

// ── Rate Limiting ──
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'الطلبات كثيرة — حاول لاحقاً' },
})
app.use('/api', limiter)

// ── Body Parsing ──
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// ── Logging ──
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'))

// ── Static uploads ──
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// ── Routes ──
app.use('/api/auth',       authRoutes)
app.use('/api/recordings', recordingRoutes)
app.use('/api/analysis',   analysisRoutes)
app.use('/api/chat',       chatRoutes)
app.use('/api/progress',   progressRoutes)

// ── Health check ──
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'NutqAI API is running 🎤', timestamp: new Date() })
})

// ── 404 ──
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'المسار غير موجود' })
})

// ── Global error handler ──
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message)
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'خطأ في الخادم',
  })
})

// ── File Storage (No MongoDB needed) ──
const fs = require('fs')
const dataDir = path.join(__dirname, 'data')
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
  console.log(`📁 File storage: ${dataDir}`)
})

module.exports = app
