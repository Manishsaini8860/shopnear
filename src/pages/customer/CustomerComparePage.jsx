import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { dataService } from '../../services/dataService'
import { useCart } from '../../useCart'
import {
  CompareIcon,
  CheckIcon,
  CloseIcon,
  PinIcon,
  CartIcon,
  WalkinIcon,
  ArrowRightIcon,
} from '../../components/common/Icons'

export function CustomerComparePage() {
  const [searchParams] = useSearchParams()
  const filterCat = searchParams.get('category') || 'All'
  const [, setTick] = useState(0)

  useEffect(() => {
    return dataService.subscribe(() => setTick((t) => t + 1))
  }, [])

  const allApproved = dataService.getProducts({ onlyApproved: true })
  const categories = ['All', ...new Set(allApproved.map((p) => p.category))]

  const [selectedCategory, setSelectedCategory] = useState(filterCat)
  const [selectedProductIds, setSelectedProductIds] = useState(['prod-01', 'prod-02'])
  const [toast, setToast] = useState('')
  const { addItem } = useCart()

  const availableProducts = selectedCategory === 'All'
    ? allApproved
    : allApproved.filter((p) => p.category === selectedCategory)

  const comparedProducts = allApproved.filter((p) => selectedProductIds.includes(p.id))
  const minPrice = comparedProducts.length > 1 ? Math.min(...comparedProducts.map((p) => p.price)) : null

  function toggleProductSelection(id) {
    if (selectedProductIds.includes(id)) {
      if (selectedProductIds.length <= 1) {
        alert('Please keep at least one product selected for comparison.')
        return
      }
      setSelectedProductIds(selectedProductIds.filter((item) => item !== id))
    } else {
      if (selectedProductIds.length >= 4) {
        alert('You can compare up to 4 products simultaneously.')
        return
      }
      setSelectedProductIds([...selectedProductIds, id])
    }
  }

  function handleBuyOnline(product) {
    addItem(product)
    setToast(`✓ Added "${product.name}" to cart for Cash on Delivery checkout!`)
    setTimeout(() => setToast(''), 3000)
  }

  return (
    <div className="portal-content-container">
      <div className="breadcrumb-bar" style={{ marginBottom: '16px' }}>
        <Link to="/customer/products">← Back to Products Catalog</Link>
        <span style={{ margin: '0 8px', color: 'var(--text-muted)' }}>/</span>
        <span>Compare Matrix</span>
      </div>

      <div className="portal-page-header">
        <div>
          <div className="badge-row" style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <span className="status-pill status-verified" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <CompareIcon size={14} /> Local Price &amp; Store Comparison
            </span>
          </div>
          <h1>Compare Nearby Shops &amp; Products</h1>
          <p className="portal-header-subtitle">
            Compare prices, distances, and warranties across neighborhood sellers before choosing whether to buy online or walk into the shop.
          </p>
        </div>
      </div>

      {toast && <div className="toast-notification">{toast}</div>}

      {/* Category selector & Product Picker */}
      <div className="comparison-picker-box">
        <div className="picker-header-row">
          <div className="picker-title-group">
            <strong>Select Products to Compare</strong>
            <span className="picker-counter">({comparedProducts.length}/4 active)</span>
          </div>
          <div className="picker-filter-group">
            <label htmlFor="compare-cat-filter" style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Category:
            </label>
            <select
              id="compare-cat-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="category-dropdown"
              style={{ minHeight: '34px', minWidth: '130px', padding: '4px 10px', fontSize: '0.84rem' }}
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="picker-chips-grid">
          {availableProducts.map((p) => {
            const isSelected = selectedProductIds.includes(p.id)
            return (
              <button
                key={p.id}
                type="button"
                className={`picker-chip ${isSelected ? 'selected' : ''}`}
                onClick={() => toggleProductSelection(p.id)}
              >
                <span className="chip-check">{isSelected ? <CheckIcon size={12} strokeWidth={2.4} /> : '+'}</span>
                <span className="chip-name">{p.name}</span>
                <span className="chip-price">₹{p.price}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Side-by-Side Comparison Matrix */}
      {comparedProducts.length === 0 ? (
        <div className="empty-state-card" style={{ marginTop: '24px' }}>
          <span className="empty-icon" style={{ display: 'inline-flex', justifyContent: 'center', alignItems: 'center' }}>
            <CompareIcon size={38} />
          </span>
          <h3>No products selected for comparison</h3>
          <p>Select at least one product above to inspect prices and store details.</p>
        </div>
      ) : (
        <div className="comparison-matrix-wrapper">
          <table className="comparison-matrix-table">
            <colgroup>
              <col style={{ width: comparedProducts.length === 1 ? '30%' : comparedProducts.length === 2 ? '24%' : comparedProducts.length === 3 ? '22%' : '20%' }} />
              {comparedProducts.map((p) => (
                <col
                  key={p.id}
                  style={{
                    width: `${(100 - (comparedProducts.length === 1 ? 30 : comparedProducts.length === 2 ? 24 : comparedProducts.length === 3 ? 22 : 20)) / comparedProducts.length}%`
                  }}
                />
              ))}
            </colgroup>
            <thead>
              <tr>
                <th className="attr-header-cell">
                  <div className="attr-header-content">
                    <span className="compare-count-badge">{comparedProducts.length} of 4 Compared</span>
                    <span className="attr-header-title">Feature Breakdown</span>
                    <span className="attr-header-sub">Side-by-side local verification</span>
                  </div>
                </th>
                {comparedProducts.map((p) => (
                  <th key={p.id} className="matrix-product-col">
                    <div className="matrix-product-header">
                      <div className="matrix-thumb-box">
                        <img
                          src={p.image_url && p.image_url.trim() ? p.image_url : 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'}
                          alt={p.name}
                          className="matrix-thumb"
                          onError={(e) => {
                            e.currentTarget.onerror = null
                            e.currentTarget.src =
                              'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'
                          }}
                        />
                        {p.distance_km && <span className="matrix-dist-tag">{p.distance_km} km</span>}
                      </div>
                      <h4 className="matrix-product-name">{p.name}</h4>
                      <div className="matrix-price-wrap">
                        <span className="price-main">₹{p.price}</span>
                        {p.original_price && (
                          <span className="price-struck">₹{p.original_price}</span>
                        )}
                      </div>
                      {minPrice !== null && p.price === minPrice && (
                        <span className="badge badge-success" style={{ fontSize: '0.72rem', marginTop: '2px' }}>
                          ★ Best Price
                        </span>
                      )}
                      <button
                        type="button"
                        className="remove-compare-btn"
                        onClick={() => toggleProductSelection(p.id)}
                        title="Remove from comparison"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                      >
                        <CloseIcon size={11} strokeWidth={2.4} />
                        <span>Remove</span>
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Row 1: Seller & Trust */}
              <tr>
                <td className="attr-label">Local Seller</td>
                {comparedProducts.map((p) => (
                  <td key={p.id}>
                    <Link to={`/customer/seller/${p.seller_id}`} className="seller-name-link">
                      <strong>{p.seller_name}</strong>
                    </Link>
                    <div style={{ marginTop: '4px' }}>
                      <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <CheckIcon size={11} strokeWidth={2.4} /> Verified Merchant
                      </span>
                    </div>
                  </td>
                ))}
              </tr>

              {/* Row 2: Location & Distance */}
              <tr>
                <td className="attr-label">Store Location &amp; Distance</td>
                {comparedProducts.map((p) => (
                  <td key={p.id}>
                    <p style={{ margin: 0, fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <PinIcon size={12} /> {p.seller_location}
                    </p>
                    <span className="distance-badge" style={{ marginTop: '4px', display: 'inline-block' }}>
                      {p.distance_km ? `${p.distance_km} km away` : 'Within 2 km'}
                    </span>
                  </td>
                ))}
              </tr>

              {/* Row 3: Availability */}
              <tr>
                <td className="attr-label">Stock Availability</td>
                {comparedProducts.map((p) => (
                  <td key={p.id}>
                    <span className="stock-tag in-stock">
                      ● In Stock ({p.stock_quantity} units)
                    </span>
                  </td>
                ))}
              </tr>

              {/* Row 4: Offline Store Pickup */}
              <tr>
                <td className="attr-label">Offline Store Walk-in</td>
                {comparedProducts.map((p) => (
                  <td key={p.id}>
                    {p.offline_available ? (
                      <span className="text-success" style={{ fontWeight: 600, fontSize: '0.86rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <CheckIcon size={12} strokeWidth={2.4} /> Walk-in &amp; Verify in Person
                      </span>
                    ) : (
                      <span className="text-muted" style={{ fontSize: '0.86rem' }}>Home Delivery Only</span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Row 5: Specifications */}
              <tr>
                <td className="attr-label">Key Specifications</td>
                {comparedProducts.map((p) => (
                  <td key={p.id}>
                    {p.specs ? (
                      <ul className="matrix-specs-list">
                        {Object.entries(p.specs).map(([key, val]) => (
                          <li key={key}>
                            <strong>{key}:</strong> {val}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>{p.description}</p>
                    )}
                  </td>
                ))}
              </tr>

              {/* Row 6: Customer Decision Actions */}
              <tr className="matrix-decision-row">
                <td className="attr-label">
                  <strong>Customer Decision</strong>
                  <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', margin: '4px 0 0' }}>
                    Choose instant COD delivery or physical shop visit
                  </p>
                </td>
                {comparedProducts.map((p) => (
                  <td key={p.id}>
                    <div className="matrix-decision-btns">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleBuyOnline(p)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                      >
                        <CartIcon size={13} />
                        <span>Order COD</span>
                      </button>

                      <a
                        href={`https://maps.google.com/?q=${encodeURIComponent(`${p.seller_name} ${p.seller_location}`)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-outline btn-sm"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                      >
                        <WalkinIcon size={13} />
                        <span>Visit Shop</span>
                      </a>

                      <Link
                        to={`/customer/product/${p.id}`}
                        className="btn btn-ghost btn-xs"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                      >
                        <span>Details &amp; Warranty</span>
                        <ArrowRightIcon size={12} />
                      </Link>
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

