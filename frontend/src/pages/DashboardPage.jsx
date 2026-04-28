import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Mic, MessageCircle, TrendingUp, Award, Play, ChevronRight } from 'lucide-react'
import { progressService, recordingService } from '../services/api'
import toast from 'react-hot-toast'

function StatCard({ icon: Icon, label, value, color, bg }) {
  return (
    <div className={`${bg} rounded-2xl p-6 shadow-lg border border-white/50 flex items-center gap-4`}>
      <div className={`${color} p-3 rounded-xl text-white`}>
        <Icon size={24} />
      </div>
      <div>
        <div className="text-2xl font-bold text-gray-800">{value}</div>
        <div className="text-sm text-gray-600">{label}</div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  const { user } = useAuth()
  const navigate = useNavigate()
  const isAr = i18n.language === 'ar'

  const [stats, setStats] = useState({
    sessions: 0,
    accuracy: 0,
    recordings: 0,
    streak: 0,
    points: 0,
  })
  const [recentRecordings, setRecentRecordings] = useState([])
  const [letterStats, setLetterStats] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // Get progress
      const progressRes = await progressService.get()
      const progress = progressRes.data.data
      
      // Get recordings
      const recRes = await recordingService.getAll()
      const recordings = recRes.data.data || []
      
      setStats({
        sessions: progress?.totalSessions || 0,
        accuracy: progress?.overallAccuracy || 0,
        recordings: recordings.length,
        streak: user?.streak?.current || 0,
        points: user?.points || 0,
      })
      
      setRecentRecordings(recordings.slice(0, 5))
      setLetterStats(progress?.letterStats || [])
    } catch (err) {
      console.error('Dashboard load error:', err)
      // Guest mode: don't show error
    } finally {
      setLoading(false)
    }
  }

  const getDifficultyColor = (score) => {
    if (score >= 80) return '#1D9E75'
    if (score >= 60) return '#EF9F27'
    if (score >= 40) return '#D85A30'
    return '#D4537E'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 py-8 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            {isAr ? `مرحباً${user?.name ? `، ${user.name}` : ''} 👋` : `Welcome${user?.name ? `, ${user.name}` : ''} 👋`}
          </h1>
          <p className="text-gray-600">
            {isAr ? 'تطبيق نُطقي - لتعليم النطق الصحيح بالذكاء الاصطناعي' : 'NutqAI - Speech therapy with AI'}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <StatCard icon={Mic} label={isAr ? 'جلسات' : 'Sessions'} value={stats.sessions} color="bg-indigo-500" bg="bg-white/80" />
          <StatCard icon={TrendingUp} label={isAr ? 'الدقة' : 'Accuracy'} value={`${stats.accuracy}%`} color="bg-emerald-500" bg="bg-white/80" />
          <StatCard icon={Award} label={isAr ? 'النقاط' : 'Points'} value={stats.points} color="bg-amber-500" bg="bg-white/80" />
          <StatCard icon={Play} label={isAr ? 'تسجيلات' : 'Recordings'} value={stats.recordings} color="bg-rose-500" bg="bg-white/80" />
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <button
            onClick={() => navigate('/exercises')}
            className="p-6 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl text-white shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all text-left"
          >
            <Mic className="mb-3" size={32} />
            <h3 className="text-xl font-bold mb-1">{isAr ? 'ابدأ التمرين' : 'Start Exercise'}</h3>
            <p className="text-sm opacity-90">{isAr ? 'سجل صوتك واحصل على التقييم' : 'Record and get feedback'}</p>
          </button>

          <button
            onClick={() => navigate('/chat')}
            className="p-6 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl text-white shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all text-left"
          >
            <MessageCircle className="mb-3" size={32} />
            <h3 className="text-xl font-bold mb-1">{isAr ? 'تحدث مع AI' : 'Chat with AI'}</h3>
            <p className="text-sm opacity-90">{isAr ? 'أخصائي تخاطب ذكي يساعدك' : 'AI speech therapist help'}</p>
          </button>

          <button
            onClick={() => navigate('/progress')}
            className="p-6 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl text-white shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all text-left"
          >
            <TrendingUp className="mb-3" size={32} />
            <h3 className="text-xl font-bold mb-1">{isAr ? 'تقدمي' : 'My Progress'}</h3>
            <p className="text-sm opacity-90">{isAr ? 'تابع تطورك وإنجازاتك' : 'Track your progress'}</p>
          </button>
        </div>

        {/* Letter Performance */}
        {letterStats.length > 0 && (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg mb-8">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              {isAr ? 'أداء الحروف' : 'Letter Performance'}
            </h3>
            <div className="space-y-3">
              {letterStats.map((stat) => (
                <div key={stat.letter} className="flex items-center gap-4">
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white"
                    style={{ backgroundColor: getDifficultyColor(stat.avgScore) }}
                  >
                    {stat.letter}
                  </div>
                  <div className="flex-1">
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-1000"
                        style={{ 
                          width: `${stat.avgScore}%`,
                          backgroundColor: getDifficultyColor(stat.avgScore)
                        }}
                      />
                    </div>
                  </div>
                  <div className="text-sm font-bold" style={{ color: getDifficultyColor(stat.avgScore) }}>
                    {stat.avgScore}%
                  </div>
                  <div className="text-xs text-gray-500">
                    {stat.attempts} {isAr ? 'محاولات' : 'attempts'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Recordings */}
        {recentRecordings.length > 0 && (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              {isAr ? 'آخر التسجيلات' : 'Recent Recordings'}
            </h3>
            <div className="space-y-3">
              {recentRecordings.map((rec) => (
                <div key={rec._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                  <div>
                    <div className="font-medium text-gray-800">{rec.targetText}</div>
                    <div className="text-sm text-gray-500">
                      {isAr ? 'الدقة:' : 'Accuracy:'} {rec.analysis?.accuracyScore || 0}%
                    </div>
                  </div>
                  <ChevronRight className="text-gray-400" size={20} />
                </div>
              ))}
            </div>
          </div>
        )}

        {!user && (
          <div className="mt-8 p-6 bg-indigo-100 rounded-2xl text-center">
            <p className="text-indigo-800 mb-3">
              {isAr ? 'سجل دخولك لحفظ تقدمك وإنجازاتك' : 'Login to save your progress and achievements'}
            </p>
            <button
              onClick={() => navigate('/login')}
              className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"
            >
              {isAr ? 'تسجيل الدخول' : 'Login'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

