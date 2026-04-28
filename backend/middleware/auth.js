const jwt  = require('jsonwebtoken')
const { usersDb } = require('../utils/fileDb')

module.exports = async (req, res, next) => {
  try {
    const header = req.headers.authorization
    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'يرجى تسجيل الدخول أولاً' })
    }

    const token = header.split(' ')[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'nutqai-secret-key-2024')

    const user = usersDb.findOne({ _id: decoded.id })
    if (!user || user.isActive === false) {
      return res.status(401).json({ success: false, message: 'الحساب غير موجود أو محظور' })
    }

    // Remove password from user object
    const { password, ...safeUser } = user
    req.user = safeUser
    next()
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'انتهت صلاحية الجلسة — يرجى إعادة تسجيل الدخول' })
    }
    return res.status(401).json({ success: false, message: 'رمز المصادقة غير صالح' })
  }
}

