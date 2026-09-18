import { Link } from 'react-router-dom'
import { useAuth } from '../../useAuth'
import { authService } from '../../services/authService'

export function NotFoundPage() {
  const { user } = useAuth()
  const homePath = user ? authService.getDestinationForUser(user) : '/'

  return (
    <div className="landing-container" style={{ padding: '100px 24px', textAlign: 'center' }}>
      <div className="stat-card" style={{ maxWidth: '520px', margin: '0 auto', padding: '48px 32px' }}>
        <span style={{ fontSize: '3rem', marginBottom: '16px' }}>🧭</span>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--ink)', marginBottom: '8px' }}>
          Page Not Found
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', fontSize: '0.95rem' }}>
          The link you requested does not exist or may have been moved.
        </p>
        <Link to={homePath} className="btn btn-primary">
          {user ? 'Return to Portal' : 'Return to Home'}
        </Link>
      </div>
    </div>
  )
}

