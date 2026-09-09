import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import './App.css'

function App() {
  const [view, setView] = useState('home')
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All Categories')

  const [selectedProduct, setSelectedProduct] = useState(null)

  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    seller_name: '',
    seller_phone: '',
    seller_location: '',
    seller_latitude: '',
    seller_longitude: '',
  })

  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  const [uploadingImage, setUploadingImage] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [formSuccess, setFormSuccess] = useState('')
  const [gettingLocation, setGettingLocation] = useState(false)

  const [nearbyProducts, setNearbyProducts] = useState(false)
  const [userLocation, setUserLocation] = useState(null)

  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    fetchProducts()
  }, [])

  async function fetchProducts() {
    setLoading(true)
    setErrorMsg('')

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setErrorMsg('Error loading products: ' + error.message)
      setProducts([])
    } else {
      setProducts(data || [])
    }

    setLoading(false)
  }

  const categories = [
    'All Categories',
    ...Array.from(
      new Set(products.map((p) => p.category).filter(Boolean))
    ),
  ]

  function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371

    const dLat = ((lat2 - lat1) * Math.PI) / 180
    const dLon = ((lon2 - lon1) * Math.PI) / 180

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2)

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

    return R * c
  }

  const productsWithDistance = products.map((product) => {
    if (
      userLocation &&
      product.seller_latitude != null &&
      product.seller_longitude != null
    ) {
      const distance = calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        Number(product.seller_latitude),
        Number(product.seller_longitude)
      )

      return {
        ...product,
        distance,
      }
    }

    return {
      ...product,
      distance: null,
    }
  })

  const filteredProducts = productsWithDistance
    .filter((p) => {
      const matchesCategory =
        category === 'All Categories' || p.category === category

      const searchLower = search.toLowerCase()

      const matchesSearch =
        search === '' ||
        (p.name && p.name.toLowerCase().includes(searchLower)) ||
        (p.category && p.category.toLowerCase().includes(searchLower)) ||
        (p.description &&
          p.description.toLowerCase().includes(searchLower))

      const matchesNearby =
        !nearbyProducts ||
        (p.distance !== null && p.distance <= 10)

      return (
        matchesCategory &&
        matchesSearch &&
        matchesNearby
      )
    })
    .sort((a, b) => {
      if (nearbyProducts) {
        if (a.distance === null) return 1
        if (b.distance === null) return -1
        return a.distance - b.distance
      }

      return 0
    })

  function goHome() {
    setView('home')
    setNearbyProducts(false)
    setMenuOpen(false)
  }

  function goProducts() {
    setView('products')
    setNearbyProducts(false)
    setMenuOpen(false)
  }

  function goAdd() {
    setFormSuccess('')
    setFormError('')
    setView('add')
    setMenuOpen(false)
  }

  function goAbout() {
    setView('about')
    setNearbyProducts(false)
    setMenuOpen(false)
  }

  function openDetails(product) {
    setSelectedProduct(product)
    setView('details')
    setMenuOpen(false)
  }

  function backToProducts() {
    setSelectedProduct(null)
    setView('products')
  }

  function handleFormChange(e) {
    const { name, value } = e.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  function handleImageChange(e) {
    const file = e.target.files?.[0]

    if (!file) {
      setSelectedImage(null)
      setImagePreview('')
      return
    }

    if (!file.type.startsWith('image/')) {
      setFormError('Please select a valid image file.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError('Image size must be less than 5 MB.')
      return
    }

    setFormError('')
    setSelectedImage(file)

    const previewUrl = URL.createObjectURL(file)
    setImagePreview(previewUrl)
  }

  function getCurrentLocation() {
    setFormError('')
    setFormSuccess('')

    if (!navigator.geolocation) {
      setFormError(
        'Location is not supported by this browser.'
      )
      return
    }

    setGettingLocation(true)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = position.coords.latitude
        const longitude = position.coords.longitude

        setForm((prev) => ({
          ...prev,
          seller_latitude: latitude,
          seller_longitude: longitude,
        }))

        setGettingLocation(false)
        setFormSuccess(
          'Location captured successfully!'
        )
      },
      (error) => {
        setGettingLocation(false)

        if (error.code === 1) {
          setFormError(
            'Location permission was denied. Please allow location access.'
          )
        } else if (error.code === 2) {
          setFormError(
            'Your location could not be determined.'
          )
        } else if (error.code === 3) {
          setFormError(
            'Location request timed out. Please try again.'
          )
        } else {
          setFormError(
            'Unable to get your current location.'
          )
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    )
  }

  function findNearbyProducts() {
    setFormError('')

    if (!navigator.geolocation) {
      setFormError(
        'Location is not supported by this browser.'
      )
      return
    }

    setGettingLocation(true)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latitude = position.coords.latitude
        const longitude = position.coords.longitude

        setUserLocation({
          latitude,
          longitude,
        })

        setNearbyProducts(true)
        setGettingLocation(false)
        setView('products')
        setMenuOpen(false)
      },
      (error) => {
        setGettingLocation(false)

        if (error.code === 1) {
          setFormError(
            'Location permission was denied. Please allow location access.'
          )
        } else if (error.code === 2) {
          setFormError(
            'Your location could not be determined.'
          )
        } else if (error.code === 3) {
          setFormError(
            'Location request timed out. Please try again.'
          )
        } else {
          setFormError(
            'Unable to get your current location.'
          )
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    )
  }

  async function uploadImage(file) {
    if (!file) {
      return ''
    }

    setUploadingImage(true)

    const fileExtension = file.name.split('.').pop()

    const fileName = `${Date.now()}-${Math.random()
      .toString(36)
      .substring(2)}.${fileExtension}`

    const filePath = `products/${fileName}`

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      })

    if (uploadError) {
      setUploadingImage(false)
      throw uploadError
    }

    const { data } = supabase.storage
      .from('product-images')
      .getPublicUrl(filePath)

    setUploadingImage(false)

    return data.publicUrl
  }

  async function handleAddProduct(e) {
    e.preventDefault()

    setFormError('')
    setFormSuccess('')

    if (!form.name || !form.price || !form.category) {
      setFormError(
        'Please fill in at least Name, Price and Category.'
      )
      return
    }

    setSubmitting(true)

    try {
      let imageUrl = ''

      if (selectedImage) {
        imageUrl = await uploadImage(selectedImage)
      }

      const { error } = await supabase
        .from('products')
        .insert([
          {
            name: form.name,
            description: form.description,
            price: Number(form.price),
            category: form.category,
            image_url: imageUrl,
            seller_name: form.seller_name,
            seller_phone: form.seller_phone,
            seller_location: form.seller_location,
            seller_latitude: form.seller_latitude
              ? Number(form.seller_latitude)
              : null,
            seller_longitude: form.seller_longitude
              ? Number(form.seller_longitude)
              : null,
          },
        ])

      if (error) {
        throw error
      }

      setFormSuccess(
        'Product added successfully!'
      )

      setForm({
        name: '',
        description: '',
        price: '',
        category: '',
        seller_name: '',
        seller_phone: '',
        seller_location: '',
        seller_latitude: '',
        seller_longitude: '',
      })

      setSelectedImage(null)
      setImagePreview('')

      await fetchProducts()
    } catch (error) {
      setFormError(
        'Could not add product: ' + error.message
      )
    }

    setSubmitting(false)
  }

  return (
    <div className="app">
      <Header
        view={view}
        goHome={goHome}
        goProducts={goProducts}
        goAdd={goAdd}
        goAbout={goAbout}
        findNearbyProducts={findNearbyProducts}
        gettingLocation={gettingLocation}
        search={search}
        setSearch={setSearch}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
      />

      {view === 'home' && (
        <Home
          goProducts={goProducts}
          goAdd={goAdd}
          products={products}
          openDetails={openDetails}
          categories={categories}
          setCategory={setCategory}
        />
      )}

      {view === 'products' && (
        <ProductsPage
          products={filteredProducts}
          loading={loading}
          errorMsg={errorMsg}
          search={search}
          setSearch={setSearch}
          category={category}
          setCategory={setCategory}
          categories={categories}
          openDetails={openDetails}
          nearbyProducts={nearbyProducts}
          userLocation={userLocation}
        />
      )}

      {view === 'add' && (
        <AddProductPage
          form={form}
          handleFormChange={handleFormChange}
          handleImageChange={handleImageChange}
          getCurrentLocation={getCurrentLocation}
          imagePreview={imagePreview}
          selectedImage={selectedImage}
          uploadingImage={uploadingImage}
          gettingLocation={gettingLocation}
          submitting={submitting}
          formError={formError}
          formSuccess={formSuccess}
          handleAddProduct={handleAddProduct}
        />
      )}

      {view === 'details' && selectedProduct && (
        <ProductDetails
          product={selectedProduct}
          backToProducts={backToProducts}
        />
      )}

      {view === 'about' && <About />}

      <Footer
        goHome={goHome}
        goProducts={goProducts}
        goAdd={goAdd}
        goAbout={goAbout}
      />
    </div>
  )
}

function Header({
  view,
  goHome,
  goProducts,
  goAdd,
  goAbout,
  findNearbyProducts,
  gettingLocation,
  search,
  setSearch,
  menuOpen,
  setMenuOpen,
}) {
  function handleHeaderSearchSubmit(e) {
    e.preventDefault()
    goProducts()
  }

  return (
    <header className="header">
      <div className="header-inner">
        <button className="logo" onClick={goHome}>
          Shop<span className="logo-accent">Near</span>
        </button>

        <form
          className="header-search"
          onSubmit={handleHeaderSearchSubmit}
        >
          <input
            type="text"
            placeholder="Search products, categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="header-search-btn" aria-label="Search">
            🔍
          </button>
        </form>

        <nav className={menuOpen ? 'nav nav-open' : 'nav'}>
          <button
            className={view === 'home' ? 'nav-link active' : 'nav-link'}
            onClick={goHome}
          >
            Home
          </button>

          <button
            className={view === 'products' ? 'nav-link active' : 'nav-link'}
            onClick={goProducts}
          >
            Products
          </button>

          <button
            className="nav-link nav-nearby"
            onClick={findNearbyProducts}
            disabled={gettingLocation}
          >
            {gettingLocation ? 'Finding...' : '📍 Nearby'}
          </button>

          <button
            className={view === 'add' ? 'nav-link active' : 'nav-link'}
            onClick={goAdd}
          >
            Add Product
          </button>

          <button
            className={view === 'about' ? 'nav-link active' : 'nav-link'}
            onClick={goAbout}
          >
            About
          </button>
        </nav>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>
    </header>
  )
}

function Home({
  goProducts,
  goAdd,
  products,
  openDetails,
  categories,
  setCategory,
}) {
  const latestProducts = products.slice(0, 8)
  const categoryChips = categories.filter((c) => c !== 'All Categories')

  function handleCategoryClick(cat) {
    setCategory(cat)
    goProducts()
  }

  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <span className="hero-eyebrow">Local Marketplace</span>
          <h1>Shop Local. Discover Nearby.</h1>
          <p>
            Find products from sellers around you and shop conveniently
            from your local market.
          </p>

          <div className="hero-buttons">
            <button className="btn btn-primary" onClick={goProducts}>
              Browse Products
            </button>

            <button className="btn btn-outline" onClick={goAdd}>
              Sell Your Product
            </button>
          </div>
        </div>

        <div className="hero-cards">
          <div className="hero-mini-card">
            <span className="hero-mini-icon">🛍️</span>
            <p>Local Products</p>
          </div>
          <div className="hero-mini-card">
            <span className="hero-mini-icon">📍</span>
            <p>Nearby Sellers</p>
          </div>
          <div className="hero-mini-card">
            <span className="hero-mini-icon">🤝</span>
            <p>Trusted Community</p>
          </div>
        </div>
      </section>

      {categoryChips.length > 0 && (
        <section className="section category-section">
          <div className="section-header">
            <h2>Shop by Category</h2>
          </div>

          <div className="category-chips">
            {categoryChips.map((cat) => (
              <button
                key={cat}
                className="category-chip"
                onClick={() => handleCategoryClick(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <div className="section-header">
          <h2>Latest Products</h2>

          <button className="text-button" onClick={goProducts}>
            View All →
          </button>
        </div>

        {latestProducts.length === 0 ? (
          <div className="empty-state">
            <p className="empty-title">No products available yet.</p>
            <p className="empty-subtitle">
              Be the first to list a product on ShopNear.
            </p>
          </div>
        ) : (
          <div className="product-grid">
            {latestProducts.map((product, index) => (
              <ProductCard
                key={`${product.name}-${index}`}
                product={product}
                openDetails={openDetails}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

function ProductsPage({
  products,
  loading,
  errorMsg,
  search,
  setSearch,
  category,
  setCategory,
  categories,
  openDetails,
  nearbyProducts,
  userLocation,
}) {
  return (
    <main className="products-page">
      <section className="section">
        <div className="page-title">
          <h1>{nearbyProducts ? 'Products Near You' : 'All Products'}</h1>

          <p>
            {nearbyProducts
              ? 'Discover products available from sellers around your location.'
              : 'Find products from local sellers.'}
          </p>

          {nearbyProducts && (
            <span className="location-indicator">
              📍 Products within 10 km
            </span>
          )}
        </div>

        <div className="filters">
          <input
            type="text"
            className="search-box"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="category-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {loading && <p className="status-text">Loading products...</p>}

        {errorMsg && <p className="error-text">{errorMsg}</p>}

        {nearbyProducts && !loading && !errorMsg && products.length === 0 && (
          <div className="empty-state">
            <p className="empty-title">No products found within 10 km.</p>
            <p className="empty-subtitle">
              Try browsing all products instead.
            </p>
          </div>
        )}

        {!nearbyProducts && !loading && !errorMsg && products.length === 0 && (
          <div className="empty-state">
            <p className="empty-title">No products found.</p>
            <p className="empty-subtitle">
              Try a different search term or category.
            </p>
          </div>
        )}

        {!loading && !errorMsg && products.length > 0 && (
          <div className="product-grid">
            {products.map((product, index) => (
              <ProductCard
                key={`${product.name}-${index}`}
                product={product}
                openDetails={openDetails}
                showDistance={nearbyProducts}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

function ProductCard({ product, openDetails, showDistance = false }) {
  return (
    <article className="product-card" onClick={() => openDetails(product)}>
      <div className="product-image-wrap">
        {product.image_url ? (
          <img
            className="product-image"
            src={product.image_url}
            alt={product.name}
          />
        ) : (
          <div className="image-placeholder">No Image</div>
        )}

        {showDistance && product.distance !== null && (
          <span className="distance-badge">
            📍 {product.distance.toFixed(1)} km away
          </span>
        )}
      </div>

      <div className="product-info">
        <span className="category">{product.category || 'Other'}</span>

        <h3>{product.name}</h3>

        <p className="description">
          {product.description || 'No description available.'}
        </p>

        {product.seller_location && (
          <p className="card-seller-location">📍 {product.seller_location}</p>
        )}

        <div className="product-bottom">
          <span className="price">₹{product.price}</span>

          <button
            className="btn btn-primary view-button"
            onClick={(e) => {
              e.stopPropagation()
              openDetails(product)
            }}
          >
            View Details
          </button>
        </div>
      </div>
    </article>
  )
}

function AddProductPage({
  form,
  handleFormChange,
  handleImageChange,
  getCurrentLocation,
  imagePreview,
  selectedImage,
  uploadingImage,
  gettingLocation,
  submitting,
  formError,
  formSuccess,
  handleAddProduct,
}) {
  return (
    <main className="add-page">
      <section className="section">
        <div className="page-title">
          <h1>Add Product</h1>
          <p>List your product for nearby customers.</p>
        </div>

        <form className="product-form" onSubmit={handleAddProduct}>
          <div className="form-section-title">Product Information</div>

          <div className="form-group">
            <label>Product Name</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleFormChange}
              placeholder="e.g. LED Bulb"
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleFormChange}
              placeholder="Describe your product"
              rows="4"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Price</label>
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleFormChange}
                placeholder="e.g. 120"
                min="0"
              />
            </div>

            <div className="form-group">
              <label>Category</label>
              <input
                type="text"
                name="category"
                value={form.category}
                onChange={handleFormChange}
                placeholder="e.g. Electronics"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Product Image</label>

            <input type="file" accept="image/*" onChange={handleImageChange} />

            <p className="input-help">
              Select an image from your computer or phone. Maximum size: 5 MB.
            </p>

            {selectedImage && (
              <p className="selected-file">Selected: {selectedImage.name}</p>
            )}

            {imagePreview && (
              <div className="image-preview">
                <img src={imagePreview} alt="Product preview" />
              </div>
            )}
          </div>

          <div className="form-section-title">Seller Information</div>

          <div className="form-group">
            <label>Seller Name</label>
            <input
              type="text"
              name="seller_name"
              value={form.seller_name}
              onChange={handleFormChange}
              placeholder="e.g. Ramesh Traders"
            />
          </div>

          <div className="form-group">
            <label>Seller Phone Number</label>
            <input
              type="tel"
              name="seller_phone"
              value={form.seller_phone}
              onChange={handleFormChange}
              placeholder="e.g. 9876543210"
            />
          </div>

          <div className="form-section-title">Location</div>

          <div className="form-group">
            <label>Seller Location</label>
            <input
              type="text"
              name="seller_location"
              value={form.seller_location}
              onChange={handleFormChange}
              placeholder="e.g. Sector 15, Noida"
            />

            <button
              type="button"
              className="btn btn-outline location-btn"
              onClick={getCurrentLocation}
              disabled={gettingLocation}
            >
              {gettingLocation
                ? 'Getting Location...'
                : '📍 Use My Current Location'}
            </button>

            {form.seller_latitude && form.seller_longitude && (
              <p className="status-text">Location captured ✓</p>
            )}
          </div>

          {formError && <div className="alert alert-error">{formError}</div>}

          {formSuccess && (
            <div className="alert alert-success">{formSuccess}</div>
          )}

          <button
            type="submit"
            className="btn btn-primary submit-btn"
            disabled={submitting || uploadingImage || gettingLocation}
          >
            {uploadingImage
              ? 'Uploading Image...'
              : submitting
              ? 'Adding Product...'
              : 'Add Product'}
          </button>
        </form>
      </section>
    </main>
  )
}

function ProductDetails({ product, backToProducts }) {
  function handleContactSeller() {
    if (product.seller_phone) {
      window.location.href = `tel:${product.seller_phone}`
    }
  }

  return (
    <main className="details-page">
      <section className="section">
        <button className="btn btn-outline back-button" onClick={backToProducts}>
          ← Back to Products
        </button>

        <div className="details-content details-card">
          <div className="details-image-wrap">
            {product.image_url ? (
              <img
                className="details-image"
                src={product.image_url}
                alt={product.name}
              />
            ) : (
              <div className="image-placeholder large">No Image</div>
            )}
          </div>

          <div className="details-info">
            <span className="details-category">
              {product.category || 'Other'}
            </span>

            <h1>{product.name}</h1>

            <p className="details-price">₹{product.price}</p>

            <p className="details-description">
              {product.description || 'No description available.'}
            </p>

            {(product.seller_location || product.seller_name) && (
              <p className="details-seller">
                Sold by {product.seller_name || 'Local Seller'}
                {product.seller_location
                  ? ` — ${product.seller_location}`
                  : ''}
              </p>
            )}

            {product.distance !== null &&
              product.distance !== undefined && (
                <span className="distance-badge static">
                  📍 {product.distance.toFixed(1)} km away
                </span>
              )}

            {product.seller_phone && (
              <p className="details-phone">Phone: {product.seller_phone}</p>
            )}

            <button
              className="btn btn-primary contact-btn"
              onClick={handleContactSeller}
              disabled={!product.seller_phone}
            >
              📞 Contact Seller
            </button>
          </div>
        </div>
      </section>
    </main>
  )
}

function About() {
  return (
    <main className="about-page">
      <section className="section">
        <div className="page-title">
          <h1>About ShopNear</h1>
          <p>
            ShopNear is a local marketplace designed to connect customers
            with nearby sellers.
          </p>
        </div>

        <div className="about-content">
          <p>
            Customers can discover products available from local sellers
            without having to visit multiple shops physically.
          </p>

          <p>
            Sellers can list their products and reach more customers in
            their local area.
          </p>

          <p>
            ShopNear aims to make local shopping easier, faster and more
            convenient.
          </p>
        </div>
      </section>
    </main>
  )
}

function Footer({ goHome, goProducts, goAdd, goAbout }) {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="footer-logo">
            Shop<span className="logo-accent">Near</span>
          </span>
          <p>Your local marketplace.</p>
        </div>

        <div className="footer-links">
          <div className="footer-col">
            <h4>Shop</h4>
            <button onClick={goProducts}>Products</button>
            <button onClick={goHome}>Home</button>
          </div>

          <div className="footer-col">
            <h4>Sell</h4>
            <button onClick={goAdd}>Add Product</button>
          </div>

          <div className="footer-col">
            <h4>Company</h4>
            <button onClick={goAbout}>About</button>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} ShopNear. All rights reserved.</p>
      </div>
    </footer>
  )
}

export default App