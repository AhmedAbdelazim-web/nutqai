import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, Mic2, MessageCircle, TrendingUp,
  LogOut, Globe, LogIn, UserPlus, ChevronLeft, Home,
  Volume2
} from 'lucide-react'

export default function Layout() {
  const { t, i18n } = useTranslation()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const isAr = i18n.language === 'ar'

  const toggleLang = () => {
    const next = isAr ? 'en' : 'ar'
    i18n.changeLanguage(next)
    document.documentElement.dir  = next === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = next
  }

  const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: isAr ? 'الرئيسية' : 'Home' },
    { to: '/exercises', icon: Mic2,            label: isAr ? 'التمارين' : 'Exercises' },
    { to: '/chat',      icon: MessageCircle,    label: isAr ? 'المحادثة' : 'Chat' },
    { to: '/progress',  icon: TrendingUp,       label: isAr ? 'التقدم' : 'Progress' },
  ]

  const handleLogout = () => { logout(); navigate('/login') }

  // Don't show header on login/register pages
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register'
  if (isAuthPage) {
    return (
      <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #F7F6FF 0%, #EDE9FE 100%)' }}>
        <Outlet />
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#F7F6FF', display: 'flex', flexDirection: 'column' }}>
      
      {/* ═══ Top Horizontal Header ═══ */}
      <header style={{
        background: '#fff',
        borderBottom: '1px solid rgba(127,119,221,0.15)',
        boxShadow: '0 2px 12px rgba(83,74,183,0.08)',
        padding: '0 24px',
        height: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        flexShrink: 0,
      }}>
        {/* Left: Logo + Back */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {/* Back Button */}
          <button 
            onClick={() => navigate(-1)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '8px 14px', borderRadius: 10,
              border: '1px solid rgba(127,119,221,0.2)',
              background: '#F7F6FF', color: '#534AB7',
              cursor: 'pointer', fontSize: 13, fontWeight: 500,
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.target.style.background = '#EDE9FE' }}
            onMouseLeave={e => { e.target.style.background = '#F7F6FF' }}
          >
            <ChevronLeft size={16} />
            {isAr ? 'عودة' : 'Back'}
          </button>

          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>
            <div style={{
              width: 36, height: 36,
              background: 'linear-gradient(135deg, #7F77DD, #534AB7)',
              borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Volume2 size={18} color="#fff" />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16, color: '#1E1A3C', lineHeight: 1.2 }}>نُطقي</div>
              <div style={{ fontSize: 10, color: '#7F77DD' }}>NutqAI</div>
            </div>
          </div>
        </div>

        {/* Center: Navigation Tabs */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink 
              key={to} 
              to={to}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '10px 18px', borderRadius: 10,
                textDecoration: 'none', fontSize: 14, fontWeight: 500,
                transition: 'all 0.2s',
                background: isActive ? 'linear-gradient(135deg, #7F77DD, #534AB7)' : 'transparent',
                color: isActive ? '#fff' : '#534AB7',
                boxShadow: isActive ? '0 4px 12px rgba(83,74,183,0.3)' : 'none',
              })}
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Right: Language + Auth */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Language Switcher */}
          <button 
            onClick={toggleLang}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '8px 14px', borderRadius: 10,
              border: '1px solid rgba(127,119,221,0.2)',
              background: '#fff', color: '#534AB7',
              cursor: 'pointer', fontSize: 13, fontWeight: 500,
            }}
          >
            <Globe size={15} />
            {isAr ? 'English' : 'العربية'}
          </button>

          {/* Auth Buttons */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {/* User Avatar */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '6px 12px', borderRadius: 10,
                background: '#F7F6FF',
              }}>
                <div style={{
                  width: 30, height: 30, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #7F77DD, #1D9E75)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#fff', fontWeight: 600, fontSize: 12,
                }}>
                  {user?.name?.charAt(0) || 'م'}
                </div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#1E1A3C' }}>{user?.name || 'المستخدم'}</div>
                </div>
              </div>
              
              <button 
                onClick={handleLogout}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '8px 14px', borderRadius: 10,
                  border: '1px solid #FEE2E2',
                  background: '#FEF2F2', color: '#DC2626',
                  cursor: 'pointer', fontSize: 13, fontWeight: 500,
                }}
              >
                <LogOut size={15} />
                {isAr ? 'خروج' : 'Logout'}
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button 
                onClick={() => navigate('/login')}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '8px 16px', borderRadius: 10,
                  border: '1px solid rgba(127,119,221,0.3)',
                  background: '#fff', color: '#534AB7',
                  cursor: 'pointer', fontSize: 13, fontWeight: 500,
                }}
              >
                <LogIn size={15} />
                {isAr ? 'تسجيل الدخول' : 'Login'}
              </button>
              <button 
                onClick={() => navigate('/register')}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '8px 16px', borderRadius: 10,
                  border: 'none',
                  background: 'linear-gradient(135deg, #7F77DD, #534AB7)', 
                  color: '#fff',
                  cursor: 'pointer', fontSize: 13, fontWeight: 500,
                  boxShadow: '0 4px 12px rgba(83,74,183,0.3)',
                }}
              >
                <UserPlus size={15} />
                {isAr ? 'حساب جديد' : 'Register'}
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ═══ Main Content ═══ */}
      <main style={{ flex: 1, padding: '24px 32px', overflowY: 'auto' }}>
        <div className="page-enter">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

