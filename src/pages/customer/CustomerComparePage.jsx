import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { dataService } from '../../services/dataService'
import { useCart } from '../../useCart'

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
      <div className="portal-page-header">
        <div>
          <div className="badge-row" style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <span className="status-pill status-verified">⚖️ Local Price &amp; Store Comparison</span>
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <strong>Select Products to Compare (Choose up to 4):</strong>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <label htmlFor="compare-cat-filter" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Category:
            </label>
            <select
              id="compare-cat-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="category-dropdown"
              style={{ minHeight: '36px', minWidth: '120px', padding: '6px 12px', fontSize: '0.85rem' }}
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
                <span className="chip-check">{isSelected ? '✓' : '+'}</span>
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
          <span className="empty-icon">⚖️</span>
          <h3>No products selected for comparison</h3>
          <p>Select at least one product above to inspect prices and store details.</p>
        </div>
      ) : (
        <div className="comparison-matrix-wrapper" style={{ marginTop: '28px' }}>
          <table className="comparison-matrix-table">
            <thead>
              <tr>
                <th style={{ width: '220px' }}>Attribute</th>
                {comparedProducts.map((p) => (
                  <th key={p.id} className="matrix-product-col">
                    <img src={p.image_url} alt={p.name} className="matrix-thumb" />
                    <h4>{p.name}</h4>
                    <span className="price-main" style={{ fontSize: '1.4rem' }}>₹{p.price}</span>
                    {p.original_price && (
                      <span className="price-struck">₹{p.original_price}</span>
                    )}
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
                      <span className="badge badge-success">✓ Verified Merchant</span>
                    </div>
                  </td>
                ))}
              </tr>

              {/* Row 2: Location & Distance */}
              <tr>
                <td className="attr-label">Store Location &amp; Distance</td>
                {comparedProducts.map((p) => (
                  <td key={p.id}>
                    <p>📍 {p.seller_location}</p>
                    <span className="distance-badge" style={{ marginTop: '4px' }}>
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
                      ● In Stock ({p.stock_quantity} available)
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
                      <span className="text-success" style={{ fontWeight: 600 }}>
                        ✓ Walk-in &amp; Verify in Person
                      </span>
                    ) : (
                      <span className="text-muted">Home Delivery Only</span>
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
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{p.description}</p>
                    )}
                  </td>
                ))}
              </tr>

              {/* Row 6: Customer Decision Actions */}
              <tr className="matrix-decision-row">
                <td className="attr-label">Customer Decision</td>
                {comparedProducts.map((p) => (
                  <td key={p.id}>
                    <div className="matrix-decision-btns">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        style={{ width: '100%', marginBottom: '8px' }}
                        onClick={() => handleBuyOnline(p)}
                      >
                        Buy Online (COD) 🛒
                      </button>

                      <a
                        href={`https://maps.google.com/?q=${encodeURIComponent(`${p.seller_name} ${p.seller_location}`)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-outline btn-sm"
                        style={{ width: '100%', marginBottom: '8px' }}
                      >
                        🚶 Visit Shop Offline
                      </a>

                      <Link
                        to={`/customer/product/${p.id}`}
                        className="btn btn-ghost btn-xs"
                        style={{ width: '100%' }}
                      >
                        Full Details &amp; Warranty →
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

