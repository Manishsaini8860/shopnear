import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../useAuth'
import { authService } from '../../services/authService'
import { dataService } from '../../services/dataService'
import {
  SearchIcon,
  StoreIcon,
  LockIcon,
  CashIcon,
  WalkinIcon,
  PinIcon,
  PackageIcon,
  CompareIcon,
  ShieldCheckIcon,
  CheckIcon,
  ArrowRightIcon,
} from '../../components/common/Icons'

export function LandingPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [featuredProducts] = useState(() => dataService.getProducts({ onlyApproved: true }).slice(0, 4))

  useEffect(() => {
    // Authenticated users are automatically redirected to their portal
    if (user) {
      const destination = authService.getDestinationForUser(user)
      navigate(destination, { replace: true })
    }
  }, [user, navigate])

  function handleSearchSubmit(e) {
    e.preventDefault()
    if (!searchQuery.trim()) {
      navigate('/login')
      return
    }
    navigate(`/login?q=${encodeURIComponent(searchQuery.trim())}`)
  }

  return (
    <div className="landing-page-wrapper">
      {/* -------------------------------------------------------------
          1. HERO SECTION
          ------------------------------------------------------------- */}
      <section className="landing-hero-section">
        <div className="landing-hero-container">
          <div className="hero-pill-badge">
            <span className="live-dot"></span>
            <span>Hyperlocal Neighborhood Marketplace • 10 km Radius</span>
          </div>

          <h1 className="hero-main-headline">
            Compare Nearby Shops. <br />
            <span className="hero-highlight-text">Buy With Confidence.</span>
          </h1>

          <p className="hero-supporting-text">
            Stop walking store-to-store to check prices and stock. ShopNear lets you discover verified neighborhood merchants, compare prices side-by-side, and choose whether to order for instant Cash on Delivery or walk into the shop.
          </p>

          <div className="hero-search-box">
            <form onSubmit={handleSearchSubmit} className="search-bar-inner">
              <span className="search-icon">
                <SearchIcon size={16} />
              </span>
              <input
                type="text"
                placeholder="Search products or stores near you..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search products or stores near you"
              />
              <button type="submit" className="btn btn-primary">
                Find Nearby
              </button>
            </form>
            <div className="hero-category-chips">
              <span className="chips-label">Popular:</span>
              <Link to="/login?category=Electronics" className="chip">Electronics</Link>
              <Link to="/login?category=Groceries" className="chip">Groceries</Link>
              <Link to="/login?category=Hardware" className="chip">Hardware</Link>
              <Link to="/login?category=Mobiles" className="chip">Mobiles</Link>
            </div>
          </div>

          <div className="hero-cta-button-group">
            <Link to="/login" className="btn btn-primary btn-lg hero-cta-btn">
              <span>Explore Nearby Products</span>
              <ArrowRightIcon size={16} />
            </Link>
            <Link to="/seller/apply" className="btn btn-outline btn-lg hero-seller-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <StoreIcon size={16} />
              <span>Register Your Shop</span>
            </Link>
          </div>

          <div className="hero-trust-microcopy">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <LockIcon size={13} /> Verified Physical Stores
            </span>
            <span className="dot-divider">•</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <CashIcon size={13} /> Cash on Delivery
            </span>
            <span className="dot-divider">•</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <WalkinIcon size={13} /> Direct Walk-in Option
            </span>
          </div>

          {featuredProducts.length > 0 && (
            <div className="hero-products-preview">
              <div className="preview-header">
                <h3>Trending Nearby Right Now</h3>
                <span>In Stock • Real Stores • Instant COD</span>
              </div>
              <div className="hero-products-grid">
                {featuredProducts.map((p) => {
                  const discountPercent = p.original_price && p.original_price > p.price
                    ? Math.round(((p.original_price - p.price) / p.original_price) * 100)
                    : null

                  return (
                    <Link
                      to="/login"
                      key={p.id}
                      className="hero-product-card"
                      style={{ textDecoration: 'none', color: 'inherit' }}
                    >
                      <div className="hero-card-img-wrap">
                        {p.image_url ? (
                          <img
                            src={p.image_url && p.image_url.trim() ? p.image_url : 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'}
                            alt={p.name}
                            className="hero-card-img"
                            onError={(e) => {
                              e.currentTarget.onerror = null
                              e.currentTarget.src =
                                'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'
                            }}
                          />
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                            <PackageIcon size={32} />
                          </div>
                        )}
                        <span className="hero-card-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                          <CheckIcon size={11} strokeWidth={2.4} /> Verified Store
                        </span>
                        <span className="hero-card-distance" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                          <PinIcon size={11} /> {p.distance_km || 1.2} km
                        </span>
                      </div>
                      <div className="hero-card-body">
                        <span className="hero-card-category">{p.category || 'Local Retail'}</span>
                        <h4 className="hero-card-title">{p.name}</h4>
                        <div className="hero-card-meta">
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <StoreIcon size={12} /> {p.seller_name || 'Verified Merchant'}
                          </span>
                        </div>
                        <div className="hero-card-price-row">
                          <div>
                            <span className="hero-price">₹{p.price}</span>
                            {p.original_price && p.original_price > p.price && (
                              <span className="hero-mrp">₹{p.original_price}</span>
                            )}
                          </div>
                          {discountPercent && (
                            <span className="hero-discount">{discountPercent}% OFF</span>
                          )}
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* -------------------------------------------------------------
          2. TRUST INDICATOR BAR
          ------------------------------------------------------------- */}
      <section className="landing-trust-bar-section">
        <div className="landing-container">
          <div className="trust-badges-grid">
            <div className="trust-badge-item">
              <div className="trust-icon-box" style={{ color: 'var(--primary)' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <polyline points="9 12 11 14 15 10" />
                </svg>
              </div>
              <div className="trust-badge-text">
                <strong>100% Verified Stores</strong>
                <p>Physical store &amp; trade license KYC audit</p>
              </div>
            </div>

            <div className="trust-badge-item">
              <div className="trust-icon-box" style={{ color: 'var(--primary)' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1z" />
                  <path d="M2 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1z" />
                  <path d="M7 21h10" />
                  <path d="M12 3v18" />
                  <path d="M3 7h18" />
                </svg>
              </div>
              <div className="trust-badge-text">
                <strong>Transparent Comparison</strong>
                <p>Real-time prices across nearby shops</p>
              </div>
            </div>

            <div className="trust-badge-item">
              <div className="trust-icon-box" style={{ color: 'var(--primary)' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </div>
              <div className="trust-badge-text">
                <strong>Walk-In or Delivery</strong>
                <p>Inspect in person or get COD at your door</p>
              </div>
            </div>

            <div className="trust-badge-item">
              <div className="trust-icon-box" style={{ color: 'var(--primary)' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
              </div>
              <div className="trust-badge-text">
                <strong>Zero Online Markup</strong>
                <p>Exact same prices as in-store counter</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------
          3. THE PROBLEM VS THE SHOPNEAR WAY
          ------------------------------------------------------------- */}
      <section className="landing-comparison-section">
        <div className="landing-container">
          <div className="section-header-block text-center">
            <span className="section-kicker">The Smarter Way To Shop</span>
            <h2 className="section-title">Why Struggle With Traditional Store-Hopping?</h2>
            <p className="section-subtitle">
              Local retail has great stock ready today, but finding the right shop has always been frustrating. ShopNear changes that.
            </p>
          </div>

          <div className="problem-solution-grid">
            {/* The Old Way */}
            <div className="dichotomy-card old-way-card">
              <div className="dichotomy-header">
                <span className="dichotomy-tag old-tag">The Traditional Way</span>
                <h3>Walking Store-to-Store</h3>
              </div>
              <ul className="dichotomy-list">
                <li>
                  <span className="list-icon negative">✕</span>
                  <div>
                    <strong>Wasted time &amp; travel:</strong>
                    <p>Visiting 4 or 5 shops in traffic only to find an item is out of stock.</p>
                  </div>
                </li>
                <li>
                  <span className="list-icon negative">✕</span>
                  <div>
                    <strong>Price confusion:</strong>
                    <p>Every store quotes a different price, leaving you unsure if you overpaid.</p>
                  </div>
                </li>
                <li>
                  <span className="list-icon negative">✕</span>
                  <div>
                    <strong>Waiting 3–5 days online:</strong>
                    <p>Standard e-commerce delivers from distant hubs when local shops have it now.</p>
                  </div>
                </li>
                <li>
                  <span className="list-icon negative">✕</span>
                  <div>
                    <strong>No warranty verification:</strong>
                    <p>Uncertain whether a store provides legitimate local bill and manufacturer warranty.</p>
                  </div>
                </li>
              </ul>
            </div>

            {/* The ShopNear Way */}
            <div className="dichotomy-card new-way-card">
              <div className="dichotomy-header">
                <span className="dichotomy-tag new-tag">The ShopNear Way</span>
                <h3>Instant Neighborhood Clarity</h3>
              </div>
              <ul className="dichotomy-list">
                <li>
                  <span className="list-icon positive">✓</span>
                  <div>
                    <strong>10 km Neighborhood Radius:</strong>
                    <p>Browse inventory from real, verified physical stores within 15 minutes of your location.</p>
                  </div>
                </li>
                <li>
                  <span className="list-icon positive">✓</span>
                  <div>
                    <strong>Side-by-Side Comparison:</strong>
                    <p>Compare prices, distance, stock levels, and ratings on one single screen before deciding.</p>
                  </div>
                </li>
                <li>
                  <span className="list-icon positive">✓</span>
                  <div>
                    <strong>Walk-In or Doorstep COD:</strong>
                    <p>Order Cash on Delivery or use store directions to inspect the physical product first.</p>
                  </div>
                </li>
                <li>
                  <span className="list-icon positive">✓</span>
                  <div>
                    <strong>Verified Merchant Network:</strong>
                    <p>Only licensed merchants audited by platform administrators with verified storefronts.</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------
          4. INTERACTIVE MATRIX PREVIEW (CORE USP SHOWCASE)
          ------------------------------------------------------------- */}
      <section id="compare-showcase" className="landing-matrix-showcase-section">
        <div className="landing-container">
          <div className="section-header-block text-center">
            <span className="section-kicker">Core Feature Preview</span>
            <h2 className="section-title">Side-by-Side Price &amp; Store Comparison</h2>
            <p className="section-subtitle">
              See how neighborhood shoppers compare products, distances, and prices across verified stores in real time.
            </p>
          </div>

          <div className="showcase-matrix-window">
            <div className="matrix-window-topbar">
              <div className="window-dots">
                <span className="dot dot-red"></span>
                <span className="dot dot-yellow"></span>
                <span className="dot dot-green"></span>
              </div>
              <span className="window-title">ShopNear Side-by-Side Comparison Matrix</span>
              <span className="window-badge">Live Neighborhood Sample</span>
            </div>

            <div className="matrix-table-wrapper showcase-matrix-wrap">
              <table className="showcase-matrix-table">
                <thead>
                  <tr>
                    <th className="attr-col">Attribute</th>
                    <th className="product-col best-val">
                      <span className="best-price-badge">🏆 Lowest Price</span>
                      <img
                        src="https://images.unsplash.com/photo-1550985616-10810253b84d?w=300&auto=format&fit=crop&q=80"
                        alt="Havells 10W LED"
                        className="matrix-preview-img"
                      />
                      <h4>Havells 10W Cool Day LED</h4>
                    </th>
                    <th className="product-col">
                      <span className="best-dist-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <PinIcon size={11} /> Nearest (0.8 km)
                      </span>
                      <img
                        src="https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=300&auto=format&fit=crop&q=80"
                        alt="Philips 10W Smart LED"
                        className="matrix-preview-img"
                      />
                      <h4>Philips 10W Smart LED</h4>
                    </th>
                    <th className="product-col">
                      <span className="feature-dist-badge">Inverter Backup</span>
                      <img
                        src="https://images.unsplash.com/photo-1550985616-10810253b84d?w=300&auto=format&fit=crop&q=80"
                        alt="Syska 9W Emergency LED"
                        className="matrix-preview-img"
                      />
                      <h4>Syska 9W Emergency LED</h4>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="row-label">Price vs MRP</td>
                    <td>
                      <div className="matrix-price-row">
                        <span className="highlight-price">₹260</span>
                        <span className="strike-mrp">₹320</span>
                        <span className="save-pill">Save 19%</span>
                      </div>
                    </td>
                    <td>
                      <div className="matrix-price-row">
                        <span className="highlight-price">₹280</span>
                        <span className="strike-mrp">₹349</span>
                        <span className="save-pill">Save 20%</span>
                      </div>
                    </td>
                    <td>
                      <div className="matrix-price-row">
                        <span className="highlight-price">₹490</span>
                        <span className="strike-mrp">₹599</span>
                        <span className="save-pill">Save 18%</span>
                      </div>
                    </td>
                  </tr>

                  <tr>
                    <td className="row-label">Local Store</td>
                    <td>
                      <strong>Sharma Electronics</strong>
                      <span className="verified-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <CheckIcon size={11} strokeWidth={2.4} /> Verified
                      </span>
                    </td>
                    <td>
                      <strong>Gupta Electrical Works</strong>
                      <span className="verified-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <CheckIcon size={11} strokeWidth={2.4} /> Verified
                      </span>
                    </td>
                    <td>
                      <strong>Sharma Electronics</strong>
                      <span className="verified-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <CheckIcon size={11} strokeWidth={2.4} /> Verified
                      </span>
                    </td>
                  </tr>

                  <tr>
                    <td className="row-label">Store Distance</td>
                    <td>
                      <span className="dist-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <PinIcon size={11} /> 1.2 km away
                      </span>
                    </td>
                    <td>
                      <span className="dist-chip nearest" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <PinIcon size={11} /> 0.8 km away
                      </span>
                    </td>
                    <td>
                      <span className="dist-chip" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <PinIcon size={11} /> 1.2 km away
                      </span>
                    </td>
                  </tr>

                  <tr>
                    <td className="row-label">Walk-In Purchase</td>
                    <td>
                      <span className="walkin-pill open" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <WalkinIcon size={12} /> Open for Walk-in
                      </span>
                    </td>
                    <td>
                      <span className="walkin-pill open" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <WalkinIcon size={12} /> Open for Walk-in
                      </span>
                    </td>
                    <td>
                      <span className="walkin-pill open" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <WalkinIcon size={12} /> Open for Walk-in
                      </span>
                    </td>
                  </tr>

                  <tr>
                    <td className="row-label">Action</td>
                    <td>
                      <Link to="/login" className="btn btn-primary btn-sm" style={{ width: '100%' }}>
                        Order COD (₹260)
                      </Link>
                    </td>
                    <td>
                      <Link to="/login" className="btn btn-outline-primary btn-sm" style={{ width: '100%' }}>
                        Visit Shop (0.8 km)
                      </Link>
                    </td>
                    <td>
                      <Link to="/login" className="btn btn-primary btn-sm" style={{ width: '100%' }}>
                        Order COD (₹490)
                      </Link>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="matrix-window-footer">
              <p>Compare up to 4 local items simultaneously in your customer dashboard.</p>
              <Link to="/login" className="matrix-footer-link" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <span>Launch Full Customer Comparison Matrix</span>
                <ArrowRightIcon size={14} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------
          5. HOW IT WORKS (3 SIMPLE STEPS)
          ------------------------------------------------------------- */}
      <section id="how-it-works" className="landing-steps-section">
        <div className="landing-container">
          <div className="section-header-block text-center">
            <span className="section-kicker">Simple 3-Step Process</span>
            <h2 className="section-title">How ShopNear Works For Neighborhood Buyers</h2>
            <p className="section-subtitle">
              Zero complicated apps, zero long warehouse shipping waits. Just real local shops in your area.
            </p>
          </div>

          <div className="steps-cards-grid">
            <div className="step-card">
              <div className="step-number-pill">01</div>
              <div className="step-icon-bubble" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <PinIcon size={24} />
              </div>
              <h3>Discover Local Catalogs</h3>
              <p>
                Browse live inventory from verified retail shops within a 10 km radius of your home or workplace.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number-pill">02</div>
              <div className="step-icon-bubble" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CompareIcon size={24} />
              </div>
              <h3>Compare Price &amp; Distance</h3>
              <p>
                Evaluate price differences, stock quantities, store distance, and seller ratings side-by-side.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number-pill">03</div>
              <div className="step-icon-bubble" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ShieldCheckIcon size={24} />
              </div>
              <h3>Order COD or Visit Shop</h3>
              <p>
                Place a Cash on Delivery order for doorstep delivery, or get directions to inspect the item in person.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------
          6. THE OMNICHANNEL BUY ONLINE OR WALK-IN CONCEPT
          ------------------------------------------------------------- */}
      <section className="landing-omnichannel-section">
        <div className="landing-container">
          <div className="omnichannel-split-card">
            <div className="split-column split-delivery">
              <div className="split-tag">Option A</div>
              <h3>Cash on Delivery (COD)</h3>
              <p>
                Perfect for quick household replacements and heavy items. Local merchant delivers straight to your doorstep within hours.
              </p>
              <ul className="split-features">
                <li>✓ Zero advance payment required</li>
                <li>✓ Inspect package upon delivery</li>
                <li>✓ Same-day neighborhood delivery</li>
              </ul>
            </div>

            <div className="split-divider">
              <span className="divider-circle">OR</span>
            </div>

            <div className="split-column split-walkin">
              <div className="split-tag">Option B</div>
              <h3>In-Store Walk-In &amp; Inspection</h3>
              <p>
                Want to test the item first? Check physical store hours, confirm in-stock status, and visit the shop with confidence.
              </p>
              <ul className="split-features">
                <li>✓ Direct physical product inspection</li>
                <li>✓ Real-time Google Maps directions</li>
                <li>✓ Immediate possession with no waiting</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------
          7. LOCAL MERCHANT ONBOARDING CALLOUT
          ------------------------------------------------------------- */}
      <section className="landing-merchant-cta-section">
        <div className="landing-container">
          <div className="merchant-cta-card">
            <div className="merchant-cta-content">
              <span className="merchant-badge">For Neighborhood Shop Owners</span>
              <h2>Put Your Shop on Every Screen in Your Neighborhood</h2>
              <p>
                Don't lose local customers to distant online giants. Connect directly with shoppers within 10 km who want products today. Simple inventory management, verified trust badges, and zero commission lock-ins.
              </p>

              <div className="merchant-perks-row">
                <div className="perk-item">
                  <span className="perk-icon">✓</span>
                  <span>Free KYC Storefront Verification</span>
                </div>
                <div className="perk-item">
                  <span className="perk-icon">✓</span>
                  <span>Direct Neighborhood Shopper Traffic</span>
                </div>
                <div className="perk-item">
                  <span className="perk-icon">✓</span>
                  <span>Cash on Delivery &amp; Walk-In Support</span>
                </div>
              </div>

              <div className="merchant-cta-buttons">
                <Link to="/seller/apply" className="btn btn-emerald btn-lg" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <span>Register Your Store in 3 Minutes</span>
                  <ArrowRightIcon size={16} />
                </Link>
                <Link to="/about" className="btn btn-ghost-light">
                  Learn How Seller Verification Works
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* -------------------------------------------------------------
          8. INSTANT DEMO NOTICE BAR (HELPER FOR EVALUATION)
          ------------------------------------------------------------- */}
      <section className="landing-demo-helper-section">
        <div className="landing-container">
          <div className="demo-helper-bar">
            <div className="helper-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldCheckIcon size={20} />
            </div>
            <div className="helper-text">
              <strong>Testing or Evaluating ShopNear?</strong>
              <span>
                Use our instant one-click demo credentials on the login screen to test Customer, Seller, Pending Seller, and Admin roles immediately.
              </span>
            </div>
            <Link to="/login" className="btn btn-outline-primary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <span>Open Demo Sign-In</span>
              <ArrowRightIcon size={13} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
