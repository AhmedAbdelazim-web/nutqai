import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import {
  Trophy,
  Flame,
  Target,
  TrendingUp,
  Award,
  Star,
  Mic,
  Clock,
  Calendar,
} from 'lucide-react'
import api from '../services/api'

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 shadow-lg border border-white/50 hover:shadow-xl transition-shadow">
      <div className="flex items-center gap-3 mb-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: color + '20' }}
        >
          <Icon size={20} style={{ color }} />
        </div>
        <span className="text-gray-500 text-sm font-medium">{label}</span>
      </div>
      <div className="text-2xl font-bold text-gray-800">{value}</div>
      {sub && <div className="text-xs text-gray-400 mt-1">{sub}</div>}
    </div>
  )
}

function LetterBar({ letter, score, attempts }) {
  const color =
    score >= 80 ? '#1D9E75' : score >= 60 ? '#EF9F27' : '#D85A30'
  return (
    <div className="flex items-center gap-3 mb-3">
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg"
        style={{ background: color + '18', color }}
      >
        {letter}
      </div>
      <div className="flex-1">
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{ width: `${score}%`, background: color }}
          />
        </div>
      </div>
      <div className="text-right min-w-[60px]">
        <div className="font-bold text-sm" style={{ color }}>
          {score}%
        </div>
        <div className="text-xs text-gray-400">
          {attempts} {useTranslation().i18n.language === 'ar' ? 'محاولة' : 'tries'}
        </div>
      </div>
    </div>
  )
}

export default function ProgressPage() {
  const { t, i18n } = useTranslation()
  const isAr = i18n.language === 'ar'
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProgress()
  }, [])

  const loadProgress = async () => {
    try {
      const { data: res } = await api.get('/progress')
      setData(res.data)
    } catch {
      // Guest mode: show empty state
      setData({
        totalSessions: 0,
        totalRecordings: 0,
        overallAccuracy: 0,
        totalMinutes: 0,
        letterStats: [],
        recentSessions: [],
        badgesEarned: [],
      })
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full" />
      </div>
    )
  }

  const stats = [
    {
      icon: Mic,
      label: isAr ? 'التسجيلات' : 'Recordings',
      value: data?.totalRecordings || 0,
      sub: isAr ? 'إجمالي التسجيلات' : 'Total recordings',
      color: '#534AB7',
    },
    {
      icon: Target,
      label: isAr ? 'الدقة' : 'Accuracy',
      value: `${data?.overallAccuracy || 0}%`,
      sub: isAr ? 'متوسط الدقة' : 'Average accuracy',
      color: '#1D9E75',
    },
    {
      icon: Calendar,
      label: isAr ? 'الجلسات' : 'Sessions',
      value: data?.totalSessions || 0,
      sub: isAr ? 'عدد الجلسات' : 'Total sessions',
      color: '#EF9F27',
    },
    {
      icon: Clock,
      label: isAr ? 'الدقائق' : 'Minutes',
      value: data?.totalMinutes || 0,
      sub: isAr ? 'وقت التدريب' : 'Training time',
      color: '#D85A30',
    },
  ]

  const badges = data?.badgesEarned || []
  const letterStats = data?.letterStats || []
  const recentSessions = data?.recentSessions || []

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 py-8 px-6 animate-fade-in">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-3">
            {isAr ? 'تقدمي 📊' : 'My Progress 📊'}
          </h1>
          <p className="text-gray-500">
            {isAr
              ? 'تتبع رحلتك في تحسين النطق'
              : 'Track your pronunciation journey'}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {stats.map((s, i) => (
            <StatCard key={i} {...s} />
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Letter Performance */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/50">
            <div className="flex items-center gap-2 mb-6">
              <TrendingUp size={20} className="text-indigo-600" />
              <h3 className="font-bold text-gray-800">
                {isAr ? 'أداء الحروف' : 'Letter Performance'}
              </h3>
            </div>

            {letterStats.length > 0 ? (
              letterStats.map((l) => (
                <LetterBar
                  key={l.letter}
                  letter={l.letter}
                  score={l.avgScore}
                  attempts={l.attempts}
                />
              ))
            ) : (
              <div className="text-center py-10 text-gray-400">
                <Target size={48} className="mx-auto mb-3 opacity-30" />
                <p>
                  {isAr
                    ? 'ابدأ التمارين لرؤية تقدمك'
                    : 'Start exercises to see your progress'}
                </p>
              </div>
            )}
          </div>

          {/* Badges & Sessions */}
          <div className="space-y-6">
            {/* Badges */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/50">
              <div className="flex items-center gap-2 mb-4">
                <Award size={20} className="text-amber-500" />
                <h3 className="font-bold text-gray-800">
                  {isAr ? 'الإنجازات 🏆' : 'Achievements 🏆'}
                </h3>
              </div>

              {badges.length > 0 ? (
                <div className="grid grid-cols-2 gap-3">
                  {badges.map((b, i) => (
                    <div
                      key={i}
                      className="bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 rounded-xl p-3 flex items-center gap-2"
                    >
                      <Star size={16} className="text-amber-500" />
                      <span className="text-sm font-medium text-amber-700">
                        {isAr ? b.label_ar : b.label_en}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-gray-400">
                  <Trophy size={40} className="mx-auto mb-2 opacity-30" />
                  <p className="text-sm">
                    {isAr
                      ? 'أكمل جلسات للحصول على شارات'
                      : 'Complete sessions to earn badges'}
                  </p>
                </div>
              )}
            </div>

            {/* Recent Sessions */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/50">
              <div className="flex items-center gap-2 mb-4">
                <Calendar size={20} className="text-emerald-600" />
                <h3 className="font-bold text-gray-800">
                  {isAr ? 'الجلسات الأخيرة' : 'Recent Sessions'}
                </h3>
              </div>

              {recentSessions.length > 0 ? (
                <div className="space-y-3">
                  {recentSessions.slice(0, 5).map((s, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between bg-gray-50 rounded-xl p-3"
                    >
                      <div>
                        <div className="text-sm font-medium text-gray-700">
                          {isAr ? `جلسة ${s.exerciseType || 'تمرين'}` : `${s.exerciseType || 'Exercise'} session`}
                        </div>
                        <div className="text-xs text-gray-400">
                          {new Date(s.date).toLocaleDateString(
                            isAr ? 'ar-SA' : 'en-US'
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-indigo-600">
                          {s.avgAccuracy}%
                        </div>
                        <div className="text-xs text-gray-400">
                          +{s.pointsEarned} {isAr ? 'نقطة' : 'pts'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-gray-400">
                  <Flame size={40} className="mx-auto mb-2 opacity-30" />
                  <p className="text-sm">
                    {isAr ? 'لا توجد جلسات بعد' : 'No sessions yet'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

