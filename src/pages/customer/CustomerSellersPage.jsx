import { useState } from 'react'
import { Link } from 'react-router-dom'
import { dataService } from '../../services/dataService'
import {
  CheckIcon,
  SearchIcon,
  CloseIcon,
  StoreIcon,
  PinIcon,
  StarIcon,
  PhoneIcon,
  ExternalLinkIcon,
} from '../../components/common/Icons'

export function CustomerSellersPage() {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All Stores')
  const sellers = dataService.getApprovedSellers()

  const categories = ['All Stores', ...new Set(sellers.map((s) => s.category).filter(Boolean))]

  const filtered = sellers.filter((s) => {
    const matchesCat = selectedCategory === 'All Stores' || s.category === selectedCategory
    if (!matchesCat) return false
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      s.name.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q) ||
      s.address.toLowerCase().includes(q) ||
      s.city.toLowerCase().includes(q)
    )
  })

  return (
    <div className="portal-content-container">
      <div className="portal-page-header">
        <div>
          <div className="badge-row" style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
            <span className="status-pill status-verified" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <CheckIcon size={12} strokeWidth={2.4} /> 100% Manually Verified Stores
            </span>
          </div>
          <h1>Neighborhood Verified Merchants</h1>
          <p className="portal-header-subtitle">
            Every shop listed here has verified physical address credentials and on-site warranty accountability.
          </p>
        </div>
      </div>

      <div className="catalog-filter-bar" style={{ maxWidth: '500px' }}>
        <div className="search-input-wrap">
          <span className="search-icon">
            <SearchIcon size={16} />
          </span>
          <input
            id="store-search-input"
            type="text"
            placeholder="Search stores by name, category, or sector..."
            aria-label="Search stores by name, category, or sector"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="catalog-search-input"
          />
          {search && (
            <button type="button" className="clear-btn" onClick={() => setSearch('')} aria-label="Clear search">
              <CloseIcon size={12} />
            </button>
          )}
        </div>
      </div>

      <div className="filter-chips-row" style={{ marginTop: '16px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`filter-chip ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state-card" style={{ marginTop: '24px' }}>
          <span className="empty-icon" style={{ display: 'flex', justifyContent: 'center' }}>
            <StoreIcon size={36} />
          </span>
          <h3>No stores match your search</h3>
          <p>Try searching for a different trade name or category.</p>
        </div>
      ) : (
        <div className="sellers-directory-grid" style={{ marginTop: '24px' }}>
          {filtered.map((s) => (
            <div key={s.id} className="seller-directory-card">
              <div className="seller-header-flex">
                <div className="store-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <StoreIcon size={20} />
                </div>
                <div>
                  <Link to={`/customer/seller/${s.id}`}>
                    <h3 className="store-name">{s.name}</h3>
                  </Link>
                  <p className="store-category">{s.category}</p>
                </div>
              </div>

              <p className="store-description" style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: '8px 0', lineHeight: 1.4 }}>
                {s.description || 'Verified neighborhood supplier of authentic products.'}
              </p>

              <p className="store-address" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <PinIcon size={13} /> {s.address}, {s.city}
              </p>

              <div className="store-rating-row">
                <span className="star-rating" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <StarIcon size={13} filled={true} /> {s.rating} / 5
                </span>
                <span className="reviews-count">({s.reviews_count} reviews)</span>
                <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <CheckIcon size={11} strokeWidth={2.4} /> Verified Partner
                </span>
              </div>

              <div className="store-card-actions">
                <Link to={`/customer/seller/${s.id}`} className="btn btn-primary btn-sm store-catalog-btn">
                  View Shop Catalog ({s.product_count} items)
                </Link>
                <div className="store-contact-row">
                  <a href={`tel:${s.phone}`} className="btn btn-outline btn-sm store-contact-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <PhoneIcon size={13} />
                    <span>Call</span>
                  </a>
                  <a
                    href={`https://wa.me/91${s.whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-ghost btn-sm store-contact-btn"
                    title="Chat on WhatsApp"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                  >
                    <ExternalLinkIcon size={13} />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

