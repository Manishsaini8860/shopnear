import { useState } from 'react'
import { useAuth } from '../../useAuth'
import { dataService } from '../../services/dataService'
import { CopyIcon, CheckIcon, ExternalLinkIcon } from '../../components/common/Icons'

export function SellerProfilePage() {
  const { user, profile, refreshUser } = useAuth()
  const [copied, setCopied] = useState(false)
  const [savedMessage, setSavedMessage] = useState('')

  const [form, setForm] = useState({
    shop_name: profile?.shop_name || '',
    shop_description: profile?.shop_description || '',
    shop_address: profile?.shop_address || '',
    city: profile?.city || 'Noida',
    contact_phone: profile?.contact_phone || profile?.mobile || '',
    whatsapp: profile?.whatsapp || profile?.mobile || '',
  })

  const shopUrl = `${window.location.origin}/customer/seller/${profile?.user_id || profile?.id}`

  function handleCopy() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shopUrl).then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2500)
      })
    }
  }

  function handleSave(e) {
    e.preventDefault()
    dataService.updateSellerApplication(user.id, form)
    refreshUser()
    setSavedMessage('Store profile updated successfully!')
    setTimeout(() => setSavedMessage(''), 3000)
  }

  return (
    <div className="portal-content-container">
      <div className="portal-page-header">
        <div>
          <h1>Store Profile &amp; Offline Details</h1>
          <p className="portal-header-subtitle">
            Keep your physical address and contact phone accurate so walk-in shoppers can reach you easily.
          </p>
        </div>
      </div>

      {savedMessage && <div className="alert alert-success">{savedMessage}</div>}

      <div className="dashboard-columns-2">
        {/* Profile Edit Form */}
        <div className="stat-card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '16px' }}>
            Store Details
          </h3>

          <form onSubmit={handleSave} className="auth-form">
            <div className="form-group">
              <label htmlFor="prof-shop-name">Store / Trade Name</label>
              <input
                id="prof-shop-name"
                type="text"
                value={form.shop_name}
                onChange={(e) => setForm({ ...form, shop_name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="prof-desc">Description</label>
              <textarea
                id="prof-desc"
                rows={3}
                value={form.shop_description}
                onChange={(e) => setForm({ ...form, shop_description: e.target.value })}
              ></textarea>
            </div>

            <div className="form-group">
              <label htmlFor="prof-address">Physical Street Address</label>
              <input
                id="prof-address"
                type="text"
                value={form.shop_address}
                onChange={(e) => setForm({ ...form, shop_address: e.target.value })}
                required
              />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="prof-city">City / Area</label>
                <input
                  id="prof-city"
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="prof-phone">Phone / WhatsApp</label>
                <input
                  id="prof-phone"
                  type="tel"
                  value={form.contact_phone}
                  onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: '8px' }}>
              Save Profile Changes
            </button>
          </form>
        </div>

        {/* Shareable Storefront Link Box */}
        <div className="stat-card" style={{ padding: '24px', height: 'fit-content' }}>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ExternalLinkIcon size={18} /> Shareable Customer Link
          </h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '16px' }}>
            Share your storefront URL with neighborhood customers so they can view your products and choose between walk-in pickup or COD delivery.
          </p>

          <div className="shareable-link-box" style={{ background: 'var(--bg)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', wordBreak: 'break-all', fontSize: '0.85rem', color: 'var(--primary)', marginBottom: '16px' }}>
            <code>{shopUrl}</code>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="button" className="btn btn-outline" onClick={handleCopy}>
              {copied ? (
                <>
                  <CheckIcon size={14} strokeWidth={2.5} /> Link Copied!
                </>
              ) : (
                <>
                  <CopyIcon size={14} /> Copy Link
                </>
              )}
            </button>
            <a href={shopUrl} target="_blank" rel="noreferrer" className="btn btn-ghost" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              Open Public Storefront <ExternalLinkIcon size={14} />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

