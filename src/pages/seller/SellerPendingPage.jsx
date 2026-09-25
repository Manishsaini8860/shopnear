import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../useAuth'
import { ClockIcon, CheckIcon, LockIcon, RefreshIcon } from '../../components/common/Icons'

export function SellerPendingPage() {
  const { profile, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <div className="portal-content-container">
      <div className="pending-application-card">
        <div className="status-header-banner pending">
          <div className="status-icon-bubble"><ClockIcon size={24} /></div>
          <div className="status-header-text">
            <h2>Your seller application is under review.</h2>
            <p>Your shop will become visible to neighborhood customers only after admin verification.</p>
          </div>
        </div>

        <div className="application-details-section">
          <h3>Submitted Store Information</h3>
          <div className="submitted-info-grid">
            <div className="info-block">
              <label>Trade / Shop Name</label>
              <p>{profile?.shop_name || 'My Shop'}</p>
            </div>
            <div className="info-block">
              <label>Business Category</label>
              <p>{profile?.business_category || 'General Store'}</p>
            </div>
            <div className="info-block">
              <label>Physical Address</label>
              <p>{profile?.shop_address || 'Local Street'}</p>
            </div>
            <div className="info-block">
              <label>City / Area</label>
              <p>{profile?.city || 'Local'}</p>
            </div>
            <div className="info-block">
              <label>Registered Phone</label>
              <p>{profile?.mobile || profile?.contact_phone || '—'}</p>
            </div>
            <div className="info-block">
              <label>Submission Date</label>
              <p>{profile?.applied_at ? new Date(profile.applied_at).toLocaleDateString() : 'Today'}</p>
            </div>
          </div>
        </div>

        <div className="verification-steps-timeline">
          <h3>Verification Milestones</h3>
          <div className="timeline-steps-row" style={{ margin: '24px 0 28px' }}>
            <div className="timeline-step completed">
              <div className="step-circle"><CheckIcon size={14} strokeWidth={2.5} /></div>
              <span className="step-label">Application Submitted</span>
            </div>
            <div className="timeline-step active">
              <div className="step-circle">2</div>
              <span className="step-label">Field &amp; KYC Audit</span>
            </div>
            <div className="timeline-step">
              <div className="step-circle">3</div>
              <span className="step-label">Storefront Live</span>
            </div>
          </div>

          <div className="milestones-track">
            <div className="milestone-item completed">
              <span className="milestone-marker"><CheckIcon size={14} strokeWidth={2.5} /></span>
              <div>
                <strong>Application &amp; Documents Submitted</strong>
                <p>Store profile details received by the administrative desk.</p>
              </div>
            </div>

            <div className="milestone-item active">
              <span className="milestone-marker"><ClockIcon size={14} /></span>
              <div>
                <strong>Physical &amp; License Audit (In Progress)</strong>
                <p>Checking storefront validity and business credentials for customer safety.</p>
              </div>
            </div>

            <div className="milestone-item future">
              <span className="milestone-marker">3</span>
              <div>
                <strong>Marketplace Activation &amp; Trust Badge</strong>
                <p>Once approved, your catalog goes live across nearby search.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="locked-features-warning">
          <div className="warning-content">
            <span className="warning-icon"><LockIcon size={20} /></span>
            <div>
              <strong>Live Commerce Features Restricted</strong>
              <p>
                In accordance with ShopNear customer trust guidelines, product publishing and order acceptance remain locked until an administrator approves your physical store.
              </p>
            </div>
          </div>
        </div>

        <div className="pending-actions-bar">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => window.location.reload()}
          >
            <RefreshIcon size={16} /> Check Approval Status
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleLogout}
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  )
}

