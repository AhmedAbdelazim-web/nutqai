export default function StarRating({ score, size = 40 }) {
  const stars = 5
  const filledStars = Math.round((score / 100) * stars)

  return (
    <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
      {Array.from({ length: stars }, (_, i) => (
        <svg
          key={i}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          style={{
            filter: i < filledStars ? 'drop-shadow(0 2px 4px rgba(255,193,7,0.4))' : 'none',
            animation: i < filledStars ? `star-pop 0.4s ease-out ${i * 0.1}s both` : 'none',
          }}
        >
          <path
            d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
            fill={i < filledStars ? '#FFD700' : '#E0E0E0'}
            stroke={i < filledStars ? '#FFA000' : '#BDBDBD'}
            strokeWidth="1"
          />
        </svg>
      ))}
      <style>{`
        @keyframes star-pop {
          0% { transform: scale(0) rotate(-180deg); }
          70% { transform: scale(1.2) rotate(10deg); }
          100% { transform: scale(1) rotate(0deg); }
        }
      `}</style>
    </div>
  )
}
