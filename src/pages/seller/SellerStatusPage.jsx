import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../useAuth'
import { dataService } from '../../services/dataService'

export function SellerStatusPage() {
  const { user, profile, refreshUser, logout } = useAuth()
  const navigate = useNavigate()
  const [resubmitting, setResubmitting] = useState(false)
  const [updatedAddress, setUpdatedAddress] = useState(profile?.shop_address || '')
  const [updatedNotes, setUpdatedNotes] = useState('')
  const [message, setMessage] = useState('')

  const status = profile?.verification_status || 'rejected'
  const isSuspended = status === 'suspended' || status === 'blocked'

  function handleLogout() {
    logout()
    navigate('/', { replace: true })
  }

  function handleResubmit(e) {
    e.preventDefault()
    setResubmitting(true)
    setMessage('')

    dataService.updateSellerApplication(user.id, {
      shop_address: updatedAddress,
      shop_description: `${profile?.shop_description || ''}\n[Applicant Update]: ${updatedNotes}`,
      verification_status: 'pending', // Re-enter review queue
      rejection_reason: null,
      applied_at: new Date().toISOString(),
    })

    dataService.addAuditLog(
      'APPLICATION_RESUBMITTED',
      profile?.shop_name || 'Seller',
      'Applicant submitted revised documentation for verification.'
    )

    refreshUser()
    setMessage('Your updated application has been resubmitted to the admin queue!')
    setResubmitting(false)
  }

  return (
    <div className="portal-content-container">
      <div className="pending-application-card">
        <div className="status-header-banner rejected">
          <div className="status-icon-bubble">⚠️</div>
          <div className="status-header-text">
            <h2>
              {isSuspended
                ? `Account Status: ${status === 'blocked' ? 'Account Blocked' : 'Store Suspended'}`
                : 'Application Status: Action Required'}
            </h2>
            <p>
              {isSuspended
                ? 'Your merchant store has been temporarily restricted by the administration.'
                : 'Your seller registration was not approved during the compliance audit.'}
            </p>
          </div>
        </div>

        {profile?.rejection_reason && (
          <div className="rejection-reason-box">
            <h4>Reason Provided by Compliance Reviewer:</h4>
            <blockquote className="reason-quote">
              "{profile.rejection_reason}"
            </blockquote>
          </div>
        )}

        {message && <div className="alert alert-success">{message}</div>}

        <div className="resubmit-form-box">
          <h3>Submit Corrected Information for Re-Review</h3>
          <p className="subtext">
            Please resolve the issues highlighted above and provide updated store proof.
          </p>

          <form onSubmit={handleResubmit} className="auth-form" style={{ marginTop: '16px' }}>
            <div className="form-group">
              <label htmlFor="resubmit-address">Updated Physical Store Address</label>
              <input
                id="resubmit-address"
                type="text"
                value={updatedAddress}
                onChange={(e) => setUpdatedAddress(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="resubmit-notes">Clarification / Document Reference</label>
              <textarea
                id="resubmit-notes"
                rows={3}
                placeholder="Explain the updates made (e.g. Attached renewed municipal license, updated storefront banner photo)..."
                value={updatedNotes}
                onChange={(e) => setUpdatedNotes(e.target.value)}
                required
              ></textarea>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={resubmitting}
              >
                {resubmitting ? 'Submitting...' : 'Resubmit Application for Audit →'}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleLogout}
              >
                Sign Out
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

