import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const { t } = useTranslation()
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'adult' })
  const [loading, setLoading] = useState(false)

  const handleChange = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.password) {
      toast.error('يرجى ملء جميع الحقول')
      return
    }
    if (form.password.length < 6) {
      toast.error('كلمة المرور قصيرة جداً')
      return
    }
    setLoading(true)
    try {
      await register(form)
      toast.success('تم إنشاء الحساب بنجاح!')
      navigate('/dashboard')
    } catch {
      // handled by api interceptor
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F6FF] p-4">
      <div className="bg-white rounded-3xl p-10 w-full max-w-md shadow-xl border border-indigo-100">
        <div className="text-center mb-7">
          <h1 className="text-xl font-semibold text-gray-900 mb-1">{t('auth.register')}</h1>
          <p className="text-sm text-indigo-500">{t('auth.tagline')}</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="block text-xs text-indigo-700 mb-1 font-medium">{t('auth.name')}</label>
            <input
              type="text"
              value={form.name}
              onChange={handleChange('name')}
              dir="rtl"
              placeholder="محمد أحمد"
              className="w-full px-3 py-2.5 border border-indigo-100 rounded-lg text-sm bg-[#FAFAFE] text-gray-900 outline-none focus:border-indigo-400"
            />
          </div>

          <div className="mb-3">
            <label className="block text-xs text-indigo-700 mb-1 font-medium">{t('auth.email')}</label>
            <input
              type="email"
              value={form.email}
              onChange={handleChange('email')}
              dir="ltr"
              placeholder="example@email.com"
              className="w-full px-3 py-2.5 border border-indigo-100 rounded-lg text-sm bg-[#FAFAFE] text-gray-900 outline-none focus:border-indigo-400"
            />
          </div>

          <div className="mb-5">
            <label className="block text-xs text-indigo-700 mb-1 font-medium">{t('auth.password')}</label>
            <input
              type="password"
              value={form.password}
              onChange={handleChange('password')}
              dir="ltr"
              placeholder="••••••••"
              className="w-full px-3 py-2.5 border border-indigo-100 rounded-lg text-sm bg-[#FAFAFE] text-gray-900 outline-none focus:border-indigo-400"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg text-white text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
            style={{ background: loading ? '#AFA9EC' : '#534AB7' }}
          >
            {loading ? '...' : t('auth.register')}
          </button>
        </form>

        <p className="text-center text-xs text-gray-500 mt-4">
          {t('auth.hasAccount')}{' '}
          <Link to="/login" className="text-indigo-700 font-semibold no-underline">
            {t('auth.login')}
          </Link>
        </p>
      </div>
    </div>
  )
}
