import { useAuth } from '../../useAuth'

export function SellerReviewsPage() {
  const { profile } = useAuth()

  // Sample community reviews
  const reviews = [
    {
      id: 'rev-01',
      customer_name: 'Priya V.',
      rating: 5,
      date: '2026-09-14',
      product_name: 'Philips 10W Smart LED Bulb (B22)',
      comment: 'Very fast delivery from Sector 18! Product was brand new with valid store invoice and warranty card stamped. Excellent local service.',
    },
    {
      id: 'rev-02',
      customer_name: 'Amit Kumar',
      rating: 5,
      date: '2026-09-10',
      product_name: 'Havells Adore 10W Cool Day LED Bulb',
      comment: 'Compared prices with other shops online and this local seller offered it cheaper with same-day COD delivery.',
    },
  ]

  return (
    <div className="portal-content-container">
      <div className="portal-page-header">
        <div>
          <h1>Customer Reviews &amp; Ratings</h1>
          <p className="portal-header-subtitle">
            Feedback and trust ratings left by verified neighborhood buyers who purchased from your store.
          </p>
        </div>

        <div className="rating-summary-pill">
          <span className="star-icon">⭐</span>
          <strong>{profile?.rating || 4.9} / 5.0</strong>
          <span>(Based on {profile?.reviews_count || 28} verified purchases)</span>
        </div>
      </div>

      <div className="reviews-list-container">
        {reviews.map((r) => (
          <div key={r.id} className="stat-card" style={{ padding: '20px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <strong>{r.customer_name}</strong>
                <span className="badge badge-success">✓ Verified Neighborhood Buyer</span>
              </div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{r.date}</span>
            </div>

            <div style={{ color: 'var(--accent)', fontSize: '1rem', marginBottom: '8px' }}>
              {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
            </div>

            <p style={{ fontSize: '0.88rem', color: 'var(--primary)', fontWeight: 600, marginBottom: '6px' }}>
              Item: {r.product_name}
            </p>

            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              "{r.comment}"
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

