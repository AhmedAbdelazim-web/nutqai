import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const { t } = useTranslation()
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [loading,  setLoading]  = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    if (!email || !password) { toast.error('يرجى ملء جميع الحقول'); return }
    setLoading(true)
    try {
      await login(email, password)
      toast.success('مرحباً بعودتك!')
      navigate('/dashboard')
    } catch {
      // error handled by interceptor
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: '#F7F6FF', padding: 16,
    }}>
      <div className="animate-fade-in" style={{
        background: '#fff', borderRadius: 24, padding: '40px 36px',
        width: '100%', maxWidth: 400, position: 'relative', zIndex: 1,
        boxShadow: '0 20px 60px rgba(83,74,183,0.12)',
        border: '1px solid rgba(127,119,221,0.15)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 56, height: 56, background: 'linear-gradient(135deg, #7F77DD, #534AB7)',
            borderRadius: 16, display: 'flex', alignItems: 'center',
            justifyContent: 'center', margin: '0 auto 12px',
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
              <path d="M9 9c0-1.1.9-2 2-2s2 .9 2 2v6c0 1.1-.9 2-2 2s-2-.9-2-2V9z"/>
              <circle cx="17" cy="12" r="1.8" opacity="0.7"/>
              <circle cx="7"  cy="12" r="1.8" opacity="0.7"/>
            </svg>
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 600, color: '#1E1A3C', margin: '0 0 6px' }}>
            {t('auth.welcome')}
          </h1>
          <p style={{ fontSize: 14, color: '#7F77DD', margin: 0 }}>{t('auth.tagline')}</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: 'block', fontSize: 13, color: '#534AB7', marginBottom: 6, fontWeight: 500 }}>
              {t('auth.email')}
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              dir="ltr"
              style={{
                width: '100%', padding: '11px 14px', border: '1.5px solid #EEEDFE',
                borderRadius: 10, fontSize: 14, background: '#FAFAFE',
                color: '#1E1A3C', outline: 'none', transition: 'border-color 0.2s',
              }}
              onFocus={e => e.target.style.borderColor = '#7F77DD'}
              onBlur={e => e.target.style.borderColor = '#EEEDFE'}
              placeholder="example@email.com"
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: 'block', fontSize: 13, color: '#534AB7', marginBottom: 6, fontWeight: 500 }}>
              {t('auth.password')}
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              dir="ltr"
              style={{
                width: '100%', padding: '11px 14px', border: '1.5px solid #EEEDFE',
                borderRadius: 10, fontSize: 14, background: '#FAFAFE',
                color: '#1E1A3C', outline: 'none', transition: 'border-color 0.2s',
              }}
              onFocus={e => e.target.style.borderColor = '#7F77DD'}
              onBlur={e => e.target.style.borderColor = '#EEEDFE'}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" disabled={loading} style={{
            width: '100%', padding: '13px', background: loading ? '#AFA9EC' : '#534AB7',
            color: '#fff', border: 'none', borderRadius: 10, fontSize: 15,
            fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
            fontFamily: 'Cairo, sans-serif', transition: 'all 0.2s',
          }}>
            {loading ? '...' : t('auth.submit')}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: 13, color: '#888', marginTop: 20 }}>
          {t('auth.noAccount')}{' '}
          <Link to="/register" style={{ color: '#534AB7', fontWeight: 600, textDecoration: 'none' }}>
            {t('auth.register')}
          </Link>
        </p>
      </div>
    </div>
  )
}
