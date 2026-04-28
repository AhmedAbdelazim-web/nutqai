export default function LoadingScreen() {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', background: '#F7F6FF', gap: 20,
    }}>
      <div style={{
        width: 56, height: 56, background: 'linear-gradient(135deg, #7F77DD, #534AB7)',
        borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
          <path d="M9 9c0-1.1.9-2 2-2s2 .9 2 2v6c0 1.1-.9 2-2 2s-2-.9-2-2V9z"/>
          <circle cx="17" cy="12" r="1.8" opacity="0.7"/>
          <circle cx="7"  cy="12" r="1.8" opacity="0.7"/>
        </svg>
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            width: 8, height: 8, borderRadius: '50%', background: '#7F77DD',
            animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
          }} />
        ))}
      </div>
      <p style={{ color: '#7F77DD', fontSize: 14, fontFamily: 'Cairo, sans-serif' }}>
        جارٍ التحميل...
      </p>
    </div>
  )
}
