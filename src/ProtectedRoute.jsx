import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './useAuth'

export default function ProtectedRoute({
  children,
  requiredRole,
  allowPendingSeller = false,
}) {
  const { user, profile, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="auth-loading-screen">
        <div className="spinner"></div>
        <p>Verifying permissions...</p>
      </div>
    )
  }

  // 1. Unauthenticated users are sent to login
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  const accountType = profile?.account_type || user?.account_type

  // 2. Role validation
  if (requiredRole && accountType !== requiredRole) {
    // Safe redirect based on actual user role
    if (accountType === 'admin') {
      return <Navigate to="/admin" replace />
    }
    if (accountType === 'seller') {
      return <Navigate to="/seller" replace />
    }
    return <Navigate to="/customer" replace />
  }

  // 3. Special Seller Verification Gate
  if (accountType === 'seller') {
    const status = profile?.verification_status || profile?.seller_profile?.verification_status || 'pending'

    // If seller is rejected, suspended, or blocked, redirect to status page unless already there
    if ((status === 'rejected' || status === 'suspended' || status === 'blocked') && location.pathname !== '/seller/application-status') {
      return <Navigate to="/seller/application-status" replace />
    }

    // If seller is not approved and route does not allow pending/status access
    if (status !== 'approved' && !allowPendingSeller) {
      if (status === 'rejected' || status === 'suspended' || status === 'blocked') {
        return <Navigate to="/seller/application-status" replace />
      }
      return <Navigate to="/seller/pending" replace />
    }
  }

  return children
}
