export default function ProgressPlant({ progress, size = 200 }) {
  // progress is 0-100
  const height = Math.min(progress, 100)
  const leaves = Math.floor(height / 20)

  return (
    <div style={{ position: 'relative', width: size, height: size * 1.2, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end' }}>
      {/* Pot */}
      <svg width={size * 0.6} height={size * 0.3} viewBox="0 0 60 30">
        <path d="M5 0 L55 0 L50 30 L10 30 Z" fill="#D2691E" />
        <path d="M5 0 L55 0" stroke="#8B4513" strokeWidth="3" />
      </svg>

      {/* Stem and Leaves */}
      <svg width={size} height={size} viewBox="0 0 100 120" style={{ position: 'absolute', bottom: size * 0.25, overflow: 'visible' }}>
        {/* Stem */}
        <path
          d={`M50 120 Q50 ${120 - height * 0.8} 50 ${120 - height}`}
          fill="none"
          stroke="#4CAF50"
          strokeWidth="4"
          strokeLinecap="round"
          style={{ transition: 'all 0.5s ease-out' }}
        />

        {/* Flower at top if complete */}
        {height >= 95 && (
          <g style={{ animation: 'flower-bloom 0.5s ease-out' }}>
            <circle cx="50" cy={120 - height} r="12" fill="#FF69B4" />
            <circle cx="50" cy={120 - height - 8} r="8" fill="#FFB6C1" />
            <circle cx="50" cy={120 - height + 8} r="8" fill="#FFB6C1" />
            <circle cx="42" cy={120 - height} r="8" fill="#FFB6C1" />
            <circle cx="58" cy={120 - height} r="8" fill="#FFB6C1" />
            <circle cx="50" cy={120 - height} r="5" fill="#FFD700" />
          </g>
        )}

        {/* Leaves */}
        {Array.from({ length: leaves }, (_, i) => {
          const y = 120 - (height * 0.7) + (i * height * 0.15)
          const side = i % 2 === 0 ? -1 : 1
          return (
            <ellipse
              key={i}
              cx={50 + side * 15}
              cy={y}
              rx="12"
              ry="6"
              fill="#4CAF50"
              style={{
                transformOrigin: '50px center',
                animation: `leaf-grow 0.4s ease-out ${i * 0.1}s both`,
              }}
            />
          )
        })}
      </svg>

      {/* Growth label */}
      <div style={{
        position: 'absolute',
        top: 0,
        background: '#4CAF50',
        color: '#fff',
        padding: '4px 12px',
        borderRadius: 12,
        fontSize: 12,
        fontWeight: 'bold',
      }}>
        {height >= 100 ? '🌸 ممتاز!' : `🌱 ${Math.round(height)}%`}
      </div>

      <style>{`
        @keyframes leaf-grow {
          0% { transform: scale(0); }
          100% { transform: scale(1); }
        }
        @keyframes flower-bloom {
          0% { transform: scale(0) rotate(-45deg); }
          100% { transform: scale(1) rotate(0deg); }
        }
      `}</style>
    </div>
  )
}
