import { useState, useEffect } from 'react'
import { useAuth } from '../../useAuth'
import { dataService } from '../../services/dataService'
import { PackageIcon, CloseIcon, CheckIcon, EditIcon, TrashIcon } from '../../components/common/Icons'

export function SellerProductsPage() {
  const { profile } = useAuth()
  const sellerId = profile?.user_id || profile?.id

  const [products, setProducts] = useState(
    dataService.getProducts({ sellerId, onlyApproved: false })
  )
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)

  useEffect(() => {
    return dataService.subscribe(() => {
      setProducts(dataService.getProducts({ sellerId, onlyApproved: false }))
    })
  }, [sellerId])

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && (showAddModal || editingProduct)) {
        setShowAddModal(false)
        setEditingProduct(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showAddModal, editingProduct])

  const [form, setForm] = useState({
    name: '',
    category: 'Electronics',
    price: '',
    original_price: '',
    stock_quantity: 10,
    description: '',
    image_url: '',
    offline_available: true,
  })

  function refreshList() {
    setProducts(dataService.getProducts({ sellerId, onlyApproved: false }))
  }

  function handleOpenAdd() {
    setEditingProduct(null)
    setForm({
      name: '',
      category: 'Electronics',
      price: '',
      original_price: '',
      stock_quantity: 10,
      description: '',
      image_url: '',
      offline_available: true,
    })
    setShowAddModal(true)
  }

  function handleOpenEdit(product) {
    setEditingProduct(product)
    setForm({
      name: product.name,
      category: product.category,
      price: product.price,
      original_price: product.original_price || '',
      stock_quantity: product.stock_quantity,
      description: product.description || '',
      image_url: product.image_url || '',
      offline_available: product.offline_available ?? true,
    })
    setShowAddModal(true)
  }

  function handleDelete(id) {
    if (window.confirm('Are you sure you want to remove this product listing?')) {
      dataService.deleteProduct(id, sellerId)
      refreshList()
    }
  }

  function handleToggleStock(product) {
    dataService.updateProduct(
      product.id,
      {
        is_in_stock: !product.is_in_stock,
      },
      sellerId
    )
    refreshList()
  }

  function handleSubmit(e) {
    e.preventDefault()

    const priceNum = Number(form.price)
    const origPriceNum = form.original_price ? Number(form.original_price) : null

    if (!form.name.trim() || !priceNum) {
      alert('Please provide product title and valid price.')
      return
    }

    if (editingProduct) {
      dataService.updateProduct(
        editingProduct.id,
        {
          name: form.name.trim(),
          category: form.category,
          price: priceNum,
          original_price: origPriceNum,
          stock_quantity: Number(form.stock_quantity) || 0,
          description: form.description.trim(),
          image_url: form.image_url.trim() || 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=80',
          offline_available: form.offline_available,
          is_in_stock: Number(form.stock_quantity) > 0,
        },
        sellerId
      )
    } else {
      dataService.addProduct({
        name: form.name.trim(),
        category: form.category,
        price: priceNum,
        original_price: origPriceNum,
        stock_quantity: Number(form.stock_quantity) || 10,
        description: form.description.trim(),
        image_url: form.image_url.trim() || 'https://images.unsplash.com/photo-1550985616-10810253b84d?w=600&auto=format&fit=crop&q=80',
        seller_id: sellerId,
        seller_name: profile?.shop_name || 'My Shop',
        seller_location: profile?.shop_address || 'Local Community',
        seller_phone: profile?.mobile || profile?.contact_phone || '',
        seller_verified: true,
        seller_trust_level: profile?.trust_level || 'basic',
        offline_available: form.offline_available,
        distance_km: 1.5,
        moderation_status: 'approved',
      })
    }

    setShowAddModal(false)
    refreshList()
  }

  return (
    <div className="portal-content-container">
      <div className="portal-page-header">
        <div>
          <h1>Product Catalog &amp; Stock</h1>
          <p className="portal-header-subtitle">
            Manage your physical shop inventory. Keep prices and in-stock counts updated for accurate local comparison.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleOpenAdd}>
          + Add New Product
        </button>
      </div>

      {products.length === 0 ? (
        <div className="empty-state-card">
          <span className="empty-icon" style={{ display: 'flex', justifyContent: 'center' }}>
            <PackageIcon size={36} />
          </span>
          <h3>No products in your store yet</h3>
          <p>Add your first item so nearby neighborhood shoppers can discover it.</p>
          <button type="button" className="btn btn-primary" onClick={handleOpenAdd} style={{ marginTop: '16px' }}>
            + Add Product Now
          </button>
        </div>
      ) : (
        <div className="table-responsive-card">
          <table className="portal-data-table">
            <thead>
              <tr>
                <th style={{ minWidth: '240px' }}>Item</th>
                <th>Category</th>
                <th>Price (₹)</th>
                <th>In-Stock</th>
                <th>Moderation</th>
                <th>Offline Pickup</th>
                <th style={{ minWidth: '130px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <img
                        src={p.image_url && p.image_url.trim() ? p.image_url : 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'}
                        alt={p.name}
                        className="table-item-thumb"
                        onError={(e) => {
                          e.currentTarget.onerror = null
                          e.currentTarget.src =
                            'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'
                        }}
                      />
                      <div>
                        <strong>{p.name}</strong>
                        {p.is_featured && <span className="badge badge-warning" style={{ marginLeft: '6px' }}>Featured</span>}
                      </div>
                    </div>
                  </td>
                  <td>{p.category}</td>
                  <td>
                    <strong>₹{p.price}</strong>
                    {p.original_price && (
                      <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)', marginLeft: '6px', fontSize: '0.85rem' }}>
                        ₹{p.original_price}
                      </span>
                    )}
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`stock-toggle-pill ${p.is_in_stock ? 'in-stock' : 'out-stock'}`}
                      onClick={() => handleToggleStock(p)}
                      title="Click to toggle stock status"
                    >
                      {p.is_in_stock ? '● In Stock' : '○ Out of Stock'}
                    </button>
                  </td>
                  <td>
                    <span className={`status-pill status-${p.moderation_status}`}>
                      {p.moderation_status}
                    </span>
                  </td>
                  <td>
                    {p.offline_available ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <CheckIcon size={11} strokeWidth={2.4} /> Available
                      </span>
                    ) : (
                      'Delivery only'
                    )}
                  </td>
                  <td>
                    <div className="table-action-btns">
                      <button
                        type="button"
                        className="btn btn-ghost btn-xs"
                        onClick={() => handleOpenEdit(p)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                      >
                        <EditIcon size={12} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-xs"
                        onClick={() => handleDelete(p.id)}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                      >
                        <TrashIcon size={12} />
                        <span>Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {showAddModal && (
        <div className="modal-backdrop">
          <div className="modal-window">
            <div className="modal-header">
              <h2>{editingProduct ? 'Edit Product' : 'Add New Local Product'}</h2>
              <button type="button" className="modal-close-btn" onClick={() => setShowAddModal(false)} aria-label="Close modal">
                <CloseIcon size={14} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="auth-form" style={{ padding: '20px' }}>
              <div className="form-group">
                <label htmlFor="prod-name">Product Name *</label>
                <input
                  id="prod-name"
                  type="text"
                  placeholder="e.g. Philips 10W Smart LED Bulb"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="prod-cat">Category *</label>
                  <select
                    id="prod-cat"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Groceries">Groceries</option>
                    <option value="Hardware">Hardware</option>
                    <option value="Mobiles">Mobiles</option>
                    <option value="Pharmacy">Pharmacy</option>
                    <option value="Home & Kitchen">Home &amp; Kitchen</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="prod-stock">Stock Quantity</label>
                  <input
                    id="prod-stock"
                    type="number"
                    min="0"
                    value={form.stock_quantity}
                    onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="prod-price">Selling Price (₹) *</label>
                  <input
                    id="prod-price"
                    type="number"
                    min="1"
                    placeholder="280"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="prod-orig-price">MRP / Original Price (₹)</label>
                  <input
                    id="prod-orig-price"
                    type="number"
                    placeholder="349"
                    value={form.original_price}
                    onChange={(e) => setForm({ ...form, original_price: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="prod-img">Image URL</label>
                <input
                  id="prod-img"
                  type="url"
                  placeholder="https://..."
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="prod-desc">Description &amp; Specifications</label>
                <textarea
                  id="prod-desc"
                  rows={3}
                  placeholder="Warranty terms, technical specs, or packaging details..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                ></textarea>
              </div>

              <div className="form-group-checkbox" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="checkbox"
                  id="prod-offline"
                  checked={form.offline_available}
                  onChange={(e) => setForm({ ...form, offline_available: e.target.checked })}
                />
                <label htmlFor="prod-offline">Allow customer walk-in store pickup / inspection</label>
              </div>

              <div className="modal-footer" style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingProduct ? 'Save Changes' : 'Publish Product →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

