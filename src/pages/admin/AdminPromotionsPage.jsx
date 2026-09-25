import { useState, useEffect } from 'react'
import { dataService } from '../../services/dataService'
import { ShieldCheckIcon, CloseIcon } from '../../components/common/Icons'

export function AdminPromotionsPage() {
  const [plans, setPlans] = useState([])
  const [feedback, setFeedback] = useState('')
  const [editingPlan, setEditingPlan] = useState(null)
  const [editPrice, setEditPrice] = useState('')

  function loadPlans() {
    setPlans(dataService.getPremiumPlans())
  }

  useEffect(() => {
    loadPlans()
  }, [])

  function handleSavePrice(e) {
    e.preventDefault()
    if (!editingPlan || !editPrice) return
    dataService.updatePremiumPlan(editingPlan.id, { price: Number(editPrice) })
    loadPlans()
    setEditingPlan(null)
    setFeedback(`Plan "${editingPlan.name}" pricing updated to ₹${editPrice}.`)
    setTimeout(() => setFeedback(''), 3500)
  }

  return (
    <div className="portal-content-container">
      <div className="portal-page-header">
        <div>
          <h1>Monetization & Premium Merchant Promotions</h1>
          <p className="portal-header-subtitle">
            Configure featured visibility tiers for approved merchants. Premium plans NEVER bypass merchant verification.
          </p>
        </div>
      </div>

      {feedback && <div className="toast-notification">{feedback}</div>}

      <div className="portal-card" style={{ marginBottom: '2rem', border: '1px solid #bfdbfe', backgroundColor: '#eff6ff' }}>
        <h3 style={{ margin: '0 0 0.5rem 0', color: '#1e40af', fontSize: '1.05rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheckIcon size={18} /> Core Monetization Policy & Anti-Corruption Rules
        </h3>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.875rem', color: '#1e3a8a', lineHeight: 1.6 }}>
          <li>Premium badges are <strong>exclusively available to approved, verified sellers</strong>.</li>
          <li>Purchasing a promotion plan <strong>cannot bypass verification</strong> or override rejected/pending statuses.</li>
          <li>Promotions provide radius spotlight and golden badges, but <strong>never fake customer reviews or artificial ratings</strong>.</li>
          <li>Payment integration status: <strong>Coming Soon (Local Mock Architecture Preview)</strong>.</li>
        </ul>
      </div>

      <div className="portal-grid-two-column" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {plans.map((plan) => (
          <div key={plan.id} className="portal-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600 }}>{plan.name}</h3>
                  <span className="badge badge-neutral" style={{ marginTop: '0.25rem' }}>Badge: {plan.badge}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#2563eb' }}>₹{plan.price}</span>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>/ {plan.duration}</div>
                </div>
              </div>

              <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: '#475569', marginBottom: '0.5rem' }}>Included Features:</h4>
              <ul style={{ paddingLeft: '1.2rem', fontSize: '0.875rem', color: '#334155', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                {plan.features.map((feat, i) => (
                  <li key={i}>{feat}</li>
                ))}
              </ul>
            </div>

            <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="status-badge status-approved">Active Tier</span>
              <button
                type="button"
                className="portal-btn portal-btn-sm portal-btn-secondary"
                onClick={() => {
                  setEditingPlan(plan)
                  setEditPrice(plan.price)
                }}
              >
                Configure Pricing
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Price Modal */}
      {editingPlan && (
        <div className="modal-overlay" onClick={() => setEditingPlan(null)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '450px' }}>
            <div className="modal-header">
              <h2>Configure Plan: {editingPlan.name}</h2>
              <button type="button" className="close-btn" onClick={() => setEditingPlan(null)} aria-label="Close modal"><CloseIcon size={16} /></button>
            </div>
            <form onSubmit={handleSavePrice} className="modal-body">
              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label htmlFor="edit-sub-price" style={{ display: 'block', fontWeight: 600, marginBottom: '0.4rem', fontSize: '0.9rem' }}>
                  Monthly Subscription Fee (INR)
                </label>
                <input
                  id="edit-sub-price"
                  type="number"
                  className="portal-input"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  required
                  min="0"
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="portal-btn portal-btn-secondary"
                  onClick={() => setEditingPlan(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="portal-btn portal-btn-primary">
                  Save Price
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

