import { useState } from 'react'
import { useAuth } from '../../useAuth'
import { dataService } from '../../services/dataService'

export function SellerPremiumPage() {
  const { profile } = useAuth()
  const [selectedPlan, setSelectedPlan] = useState(null)
  const plans = dataService.getPremiumPlans()

  const isApproved = profile?.verification_status === 'approved'

  return (
    <div className="portal-content-container">
      <div className="portal-page-header">
        <div>
          <h1>Premium Store Visibility &amp; Promotion</h1>
          <p className="portal-header-subtitle">
            Boost your physical shop's discovery among neighborhood buyers searching for your categories.
          </p>
        </div>
      </div>

      {/* Verification Integrity Rule Alert */}
      <div className="stat-card" style={{ background: '#f8fafc', borderColor: '#bfdbfe', padding: '20px', marginBottom: '28px' }}>
        <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
          <span style={{ fontSize: '1.8rem' }}>🛡️</span>
          <div>
            <strong style={{ color: 'var(--ink)', fontSize: '1rem' }}>
              Core Trust Rule: Premium Placement Never Bypasses Verification
            </strong>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginTop: '4px', lineHeight: 1.5 }}>
              ShopNear strictly separates visibility promotion from authenticity auditing. Only verified, active, non-suspended merchants and approved products are eligible for sponsored placement. Premium plans do not influence ratings, reviews, or safety policies.
            </p>
          </div>
        </div>
      </div>

      {!isApproved ? (
        <div className="empty-state-card">
          <span className="empty-icon">🔒</span>
          <h3>Verification Required for Promotion</h3>
          <p>
            Your store application must be approved by an administrator before you can activate premium visibility.
          </p>
        </div>
      ) : (
        <>
          <div className="plans-grid">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className={`plan-card ${selectedPlan?.id === plan.id ? 'selected' : ''}`}
                onClick={() => setSelectedPlan(plan)}
              >
                <div className="plan-header">
                  <h3>{plan.name}</h3>
                  <span className="plan-badge">{plan.badge}</span>
                </div>

                <div className="plan-pricing">
                  <span className="plan-price">₹{plan.price}</span>
                  <span className="plan-duration">/ {plan.duration}</span>
                </div>

                <ul className="plan-features-list">
                  {plan.features.map((feat, idx) => (
                    <li key={idx}>✓ {feat}</li>
                  ))}
                </ul>

                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ width: '100%', marginTop: '20px' }}
                  disabled
                >
                  Select Plan (Coming Soon)
                </button>
              </div>
            ))}
          </div>

          {/* Transparent Payment Integration Notice */}
          <div className="payment-gateway-notice" style={{ marginTop: '32px' }}>
            <div className="notice-inner">
              <span className="notice-icon">💳</span>
              <div>
                <strong>Payment Gateway Integration Notice</strong>
                <p>
                  Automated UPI and NetBanking payment gateway integration is currently in staging and will be enabled in the upcoming cloud deployment. No promotional billing is active at this time.
                </p>
              </div>
              <span className="status-pill status-pending">Integration Coming Soon</span>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

