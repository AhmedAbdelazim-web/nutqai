import { useState, useEffect } from 'react'

const MASCOT_MESSAGES = {
  welcome: [
    'مرحباً يا بطل! 🌟 جاهز للمغامرة؟',
    'أهلاً بك يا نجم! ⭐ هل أنت مستعد؟',
    'يا له من يوم رائع! 🎈 هل تريد اللعب؟',
  ],
  encouragement: [
    'أحسنت! أنت الأفضل! 🏆',
    'رائع! استمر يا بطل! 💪',
    'ممتاز! أنا فخور بك! 🌟',
    'أحسنت! نقطة ذهبية لك! ⭐',
    'واو! أنت سريع جداً! 🚀',
  ],
  tryAgain: [
    'قريب جداً! حاول مرة أخرى يا بطل! 💪',
    'لا تيأس! أنت تتحسن! 🌱',
    'محاولة رائعة! نحتاج محاولة أخرى! 🎯',
    'تقريباً! أنت تقترب! 🌟',
  ],
  listening: [
    'أستمع إليك باهتمام... 👂',
    'هل يمكنك التحدث بصوت أعلى؟ 🎤',
    'أنا أسمعك! استمر! 🎧',
  ],
}

export default function Mascot({ mood = 'welcome', size = 120 }) {
  const [message, setMessage] = useState('')
  const [showBubble, setShowBubble] = useState(true)

  useEffect(() => {
    const messages = MASCOT_MESSAGES[mood] || MASCOT_MESSAGES.welcome
    setMessage(messages[Math.floor(Math.random() * messages.length)])
    setShowBubble(true)
    const timer = setTimeout(() => setShowBubble(false), 4000)
    return () => clearTimeout(timer)
  }, [mood])

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {/* Speech Bubble */}
      {showBubble && (
        <div style={{
          position: 'absolute',
          bottom: '100%',
          left: '50%',
          transform: 'translateX(-50%)',
          marginBottom: 12,
          background: '#fff',
          border: '3px solid #FFD93D',
          borderRadius: 20,
          padding: '12px 16px',
          minWidth: 180,
          textAlign: 'center',
          fontSize: 14,
          fontWeight: 600,
          color: '#1E1A3C',
          boxShadow: '0 4px 15px rgba(255,217,61,0.3)',
          zIndex: 10,
          animation: 'bounce-in 0.5s ease-out',
        }}>
          {message}
          <div style={{
            position: 'absolute',
            bottom: -10,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 0,
            height: 0,
            borderLeft: '10px solid transparent',
            borderRight: '10px solid transparent',
            borderTop: '10px solid #FFD93D',
          }} />
        </div>
      )}

      {/* Mascot SVG - Cute Robot/Bird Character */}
      <svg width={size} height={size} viewBox="0 0 200 200" style={{ animation: 'mascot-bounce 2s ease-in-out infinite' }}>
        {/* Body */}
        <ellipse cx="100" cy="140" rx="60" ry="50" fill="#7F77DD" />
        <ellipse cx="100" cy="140" rx="50" ry="40" fill="#9B8FE8" />
        
        {/* Head */}
        <circle cx="100" cy="80" r="55" fill="#7F77DD" />
        <circle cx="100" cy="80" r="48" fill="#A398EB" />
        
        {/* Eyes */}
        <ellipse cx="78" cy="75" rx="14" ry="16" fill="#fff" />
        <ellipse cx="122" cy="75" rx="14" ry="16" fill="#fff" />
        <circle cx="80" cy="78" r="8" fill="#1E1A3C" />
        <circle cx="120" cy="78" r="8" fill="#1E1A3C" />
        <circle cx="82" cy="76" r="3" fill="#fff" />
        <circle cx="118" cy="76" r="3" fill="#fff" />
        
        {/* Beak */}
        <ellipse cx="100" cy="95" rx="12" ry="8" fill="#FFD93D" />
        
        {/* Wings */}
        <ellipse cx="35" cy="130" rx="18" ry="12" fill="#6B5DD3" transform="rotate(-20 35 130)" />
        <ellipse cx="165" cy="130" rx="18" ry="12" fill="#6B5DD3" transform="rotate(20 165 130)" />
        
        {/* Feet */}
        <ellipse cx="75" cy="185" rx="15" ry="8" fill="#FFD93D" />
        <ellipse cx="125" cy="185" rx="15" ry="8" fill="#FFD93D" />
        
        {/* Headphones/Antenna */}
        <circle cx="45" cy="60" r="12" fill="#FFD93D" />
        <circle cx="155" cy="60" r="12" fill="#FFD93D" />
        <path d="M 45 60 Q 100 20 155 60" fill="none" stroke="#FFD93D" strokeWidth="4" />
        
        {/* Sparkles */}
        <text x="25" y="40" fontSize="20" fill="#FFD93D">✨</text>
        <text x="160" y="35" fontSize="20" fill="#FFD93D">🌟</text>
      </svg>

      <style>{`
        @keyframes mascot-bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes bounce-in {
          0% { transform: translateX(-50%) scale(0); opacity: 0; }
          50% { transform: translateX(-50%) scale(1.1); }
          100% { transform: translateX(-50%) scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  )
}
