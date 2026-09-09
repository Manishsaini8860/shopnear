import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import './App.css'

function App() {
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showAddProduct, setShowAddProduct] = useState(false)

  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    image_url: ''
  })

  const [adding, setAdding] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    getProducts()
  }, [])

  async function getProducts() {
    const { data, error } = await supabase
      .from('products')
      .select('*')

    if (error) {
      console.log('Error:', error.message)
    } else {
      setProducts(data || [])
    }

    setLoading(false)
  }

  const categories = [
    'All',
    ...new Set(products.map((product) => product.category).filter(Boolean))
  ]

  const filteredProducts = products.filter((product) => {
    const searchText = search.toLowerCase()

    const matchesSearch =
      product.name?.toLowerCase().includes(searchText) ||
      product.category?.toLowerCase().includes(searchText) ||
      product.description?.toLowerCase().includes(searchText)

    const matchesCategory =
      category === 'All' || product.category === category

    return matchesSearch && matchesCategory
  })

  function handleFormChange(e) {
    const { name, value } = e.target

    setForm((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  async function handleAddProduct(e) {
    e.preventDefault()

    setMessage('')

    if (!form.name || !form.price || !form.category) {
      setMessage('Please fill Product Name, Price and Category.')
      return
    }

    setAdding(true)

    const { error } = await supabase
      .from('products')
      .insert([
        {
          name: form.name,
          description: form.description,
          price: Number(form.price),
          category: form.category,
          image_url: form.image_url
        }
      ])

    setAdding(false)

    if (error) {
      setMessage('Error: ' + error.message)
      return
    }

    setMessage('Product added successfully!')

    setForm({
      name: '',
      description: '',
      price: '',
      category: '',
      image_url: ''
    })

    await getProducts()
  }

  // ---------------- Product Details ----------------

  if (selectedProduct) {
    return (
      <div className="app">

        <header className="header">
          <h1>ShopNear</h1>
          <p>Everything Near You</p>
        </header>

        <section className="product-details">

          <button
            className="back-button"
            onClick={() => setSelectedProduct(null)}
          >
            ← Back to Products
          </button>

          <div className="details-card">

            {selectedProduct.image_url && (
              <img
                src={selectedProduct.image_url}
                alt={selectedProduct.name}
                className="details-image"
              />
            )}

            <p className="details-category">
              {selectedProduct.category}
            </p>

            <h2>{selectedProduct.name}</h2>

            <p className="details-description">
              {selectedProduct.description}
            </p>

            <p className="details-price">
              ₹{selectedProduct.price}
            </p>

            <button className="order-button">
              Contact Seller
            </button>

          </div>

        </section>

      </div>
    )
  }

  // ---------------- Add Product Page ----------------

  if (showAddProduct) {
    return (
      <div className="app">

        <header className="header">
          <h1>ShopNear</h1>
          <p>Everything Near You</p>
        </header>

        <section className="add-product-section">

          <button
            className="back-button"
            onClick={() => {
              setShowAddProduct(false)
              setMessage('')
            }}
          >
            ← Back to Products
          </button>

          <div className="add-product-card">

            <h2>Add Your Product</h2>

            <p>
              List your product on ShopNear and reach nearby customers.
            </p>

            <form onSubmit={handleAddProduct}>

              <label>Product Name</label>

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleFormChange}
                placeholder="e.g. LED Bulb"
              />

              <label>Description</label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleFormChange}
                placeholder="Enter product description"
                rows="4"
              />

              <label>Price (₹)</label>

              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleFormChange}
                placeholder="e.g. 120"
              />

              <label>Category</label>

              <input
                type="text"
                name="category"
                value={form.category}
                onChange={handleFormChange}
                placeholder="e.g. Electronics"
              />

              <label>Image URL</label>

              <input
                type="text"
                name="image_url"
                value={form.image_url}
                onChange={handleFormChange}
                placeholder="https://..."
              />

              {message && (
                <p className="form-message">
                  {message}
                </p>
              )}

              <button
                type="submit"
                className="add-submit-button"
                disabled={adding}
              >
                {adding ? 'Adding Product...' : 'Add Product'}
              </button>

            </form>

          </div>

        </section>

      </div>
    )
  }

  // ---------------- Main Products Page ----------------

  return (
    <div className="app">

      <header className="header">

        <h1>ShopNear</h1>

        <p>Everything Near You</p>

        <button
          className="add-product-button"
          onClick={() => setShowAddProduct(true)}
        >
          + Add Product
        </button>

      </header>

      <section className="products-section">

        <h2>Products</h2>

        <div className="filters">

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="search-box"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="category-select"
          >

            {categories.map((item) => (
              <option key={item} value={item}>
                {item === 'All' ? 'All Categories' : item}
              </option>
            ))}

          </select>

        </div>

        {loading ? (
          <p>Loading...</p>
        ) : filteredProducts.length === 0 ? (
          <p>No products found.</p>
        ) : (
          <div className="products">

            {filteredProducts.map((product, index) => (
              <div
                className="product-card"
                key={`${product.name}-${index}`}
                onClick={() => setSelectedProduct(product)}
              >

                {product.image_url ? (
  <img
    src={product.image_url}
    alt={product.name}
    className="product-image"
    onError={(e) => {
      e.currentTarget.style.display = 'none'
    }}
  />
) : (
  <div className="image-placeholder">
    No Image
  </div>
)}
                <h3>{product.name}</h3>

                <p className="description">
                  {product.description}
                </p>

                <p className="price">
                  ₹{product.price}
                </p>

                <p className="category">
                  {product.category}
                </p>

                <button className="view-button">
                  View Details
                </button>

              </div>
            ))}

          </div>
        )}

      </section>

    </div>
  )
}

export default App