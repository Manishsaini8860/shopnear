import { Link } from 'react-router-dom'
import { ShieldCheckIcon, CompareIcon, CashIcon } from '../../components/common/Icons'

export function AboutPage() {
  return (
    <div className="landing-container" style={{ paddingTop: '40px', paddingBottom: '80px' }}>
      <section className="section" style={{ maxWidth: '860px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <span className="landing-pill" style={{ marginBottom: '16px', display: 'inline-flex' }}>
            Our Mission
          </span>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--ink)', letterSpacing: '-0.03em' }}>
            Empowering Local Neighborhood Commerce
          </h1>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginTop: '12px', lineHeight: 1.6 }}>
            ShopNear bridges local neighborhood shops and consumers, making it effortless to discover nearby products, support local independent merchants, and make well-informed buying decisions.
          </p>
        </div>

        <div className="stat-card" style={{ padding: '32px', marginBottom: '32px' }}>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '12px' }}>
            The Real Problem We Solve
          </h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '16px' }}>
            When a customer wants to buy a product locally, they often have to visit multiple shops physically, compare prices manually, negotiate, waste hours in traffic, and still worry whether they received a fair deal.
          </p>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            Online delivery is convenient, but customers frequently face misaligned expectations or long returns. ShopNear gives you the best of both worlds: explore nearby stock, compare side-by-side, and choose between fast Cash on Delivery (COD) or walking into the local store yourself.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginBottom: '40px' }}>
          <div className="stat-card" style={{ padding: '24px' }}>
            <div style={{ marginBottom: '12px' }}>
              <ShieldCheckIcon size={32} style={{ color: 'var(--primary)' }} />
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '8px 0', color: 'var(--ink)' }}>
              Strict Seller Verification
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              No seller becomes visible without manual administrative verification of their physical storefront and identity documents.
            </p>
          </div>

          <div className="stat-card" style={{ padding: '24px' }}>
            <div style={{ marginBottom: '12px' }}>
              <CompareIcon size={32} style={{ color: 'var(--primary)' }} />
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '8px 0', color: 'var(--ink)' }}>
              Transparent Comparison
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Compare prices across multiple neighborhood stores for the same product to get genuine deals.
            </p>
          </div>

          <div className="stat-card" style={{ padding: '24px' }}>
            <div style={{ marginBottom: '12px' }}>
              <CashIcon size={32} style={{ color: 'var(--primary)' }} />
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: '8px 0', color: 'var(--ink)' }}>
              Safe Cash on Delivery
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Zero upfront online risk. Pay only after your local merchant delivers the item directly to your doorstep.
            </p>
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <Link to="/signup" className="btn btn-primary btn-lg" style={{ marginRight: '16px' }}>
            Join ShopNear Today
          </Link>
          <Link to="/seller/signup" className="btn btn-outline btn-lg">
            Register as a Seller
          </Link>
        </div>
      </section>
    </div>
  )
}

