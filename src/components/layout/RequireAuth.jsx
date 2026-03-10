import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const RequireAuth = ({ children }) => {
  const { isAuthenticated, authLoading } = useAuth()
  const location = useLocation()

  // Đang check session → không redirect vội
  if (authLoading) return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      fontFamily: "'Be Vietnam Pro', sans-serif",
    }}>
      <div style={{ textAlign: 'center', color: '#94a3b8' }}>
        <div style={{
          width: 36, height: 36,
          border: '3px solid #e2e8f0',
          borderTopColor: '#16a34a',
          borderRadius: '50%',
          animation: 'spin .7s linear infinite',
          margin: '0 auto 12px',
        }} />
        <div style={{ fontSize: 14 }}>Đang tải...</div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )

  if (!isAuthenticated) return <Navigate to="/login" state={{ from: location }} replace />

  return children
}

export default RequireAuth