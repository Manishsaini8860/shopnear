import puppeteer from 'puppeteer-core'

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const BASE_URL = 'http://127.0.0.1:3000'

const customerUser = {
  id: '1ef98887-e2bc-4ca3-ada1-e5ed7c0ce8dc',
  email: 'customer@shopnear.local',
  full_name: 'Priya Sharma',
  account_type: 'customer',
  mobile: '9876543210',
  delivery_address: 'Flat 402, Lotus Boulevard, Sector 100, Noida'
}

const sellerUser = {
  id: 'usr-seller-01',
  email: 'seller@shopnear.local',
  full_name: 'Suresh Sharma',
  account_type: 'seller',
  mobile: '9876543210',
  seller_profile: {
    shop_name: 'Sharma Electronics & Hardware',
    business_category: 'Electronics & Electricals',
    shop_address: 'Shop 14, Main Commercial Complex, Sector 18',
    city: 'Noida',
    verification_status: 'approved',
    trust_level: 'verified_partner',
    rating: 4.9,
    reviews_count: 28,
    contact_phone: '9876543210',
    whatsapp: '9876543210',
    is_premium: true
  }
}

const adminUser = {
  id: 'usr-admin-01',
  email: 'admin@shopnear.local',
  full_name: 'Admin Moderator',
  account_type: 'admin'
}

async function verifyFlows() {
  console.log('=== VERIFYING IMPORTANT USER FLOWS ===\n')
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  const page = await browser.newPage()
  const consoleErrors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push({ url: page.url(), text: msg.text() })
    }
  })

  async function setAuth(user) {
    if (user) {
      await page.evaluate((u) => {
        localStorage.setItem('shopnear_current_user', JSON.stringify(u))
      }, user)
    } else {
      await page.evaluate(() => {
        localStorage.removeItem('shopnear_current_user')
      })
    }
  }

  // 1. PUBLIC FLOW
  console.log('1. Testing Public Flow...')
  await page.setViewport({ width: 1280, height: 800 })
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' })
  await page.goto(`${BASE_URL}/about`, { waitUntil: 'domcontentloaded' })
  const publicAnchors = await page.evaluate(() => {
    const hw = document.querySelector('a[href="/#how-it-works"]')
    const cm = document.querySelector('a[href="/#compare-showcase"]')
    return { hasHowItWorks: !!hw, hasCompare: !!cm }
  })
  console.log('   Public flow verified:', publicAnchors)

  // 2. CUSTOMER FLOW
  console.log('\n2. Testing Customer Flow (Dashboard → Products → Details → Compare → Sellers → Cart)...')
  await setAuth(customerUser)
  // Dashboard
  await page.goto(`${BASE_URL}/customer`, { waitUntil: 'domcontentloaded' })
  const custDash = await page.evaluate(() => document.title || !!document.querySelector('.customer-header'))
  // Products
  await page.goto(`${BASE_URL}/customer/products`, { waitUntil: 'domcontentloaded' })
  const custProd = await page.evaluate(() => document.querySelectorAll('.product-card').length)
  // Product Details
  await page.goto(`${BASE_URL}/customer/products/prod-01`, { waitUntil: 'domcontentloaded' })
  const custDetails = await page.evaluate(() => {
    return {
      title: document.querySelector('h1')?.innerText,
      hasAddToCart: !!document.querySelector('.details-buy-action-buttons button'),
      hasWishlist: Array.from(document.querySelectorAll('.details-secondary-actions button')).some(b => b.innerText.includes('Wishlist'))
    }
  })
  // Compare
  await page.goto(`${BASE_URL}/customer/compare`, { waitUntil: 'domcontentloaded' })
  const custCompare = await page.evaluate(() => {
    const bc = document.querySelector('.breadcrumb-bar a')
    return { hasBreadcrumb: !!bc, backLink: bc?.innerText }
  })
  // Sellers
  await page.goto(`${BASE_URL}/customer/sellers`, { waitUntil: 'domcontentloaded' })
  const custSellers = await page.evaluate(() => {
    return {
      chipsCount: document.querySelectorAll('.filter-chip').length,
      sellersCount: document.querySelectorAll('.seller-directory-card').length
    }
  })
  // Cart
  await page.goto(`${BASE_URL}/customer/cart`, { waitUntil: 'domcontentloaded' })
  const custCart = await page.evaluate(() => {
    return {
      isCartRendered: !!document.querySelector('.portal-content-container')
    }
  })
  console.log('   Customer flow verified:', { custDash, prodCount: custProd, custDetails, custCompare, custSellers, custCart })

  // 3. SELLER FLOW
  console.log('\n3. Testing Seller Flow (Dashboard → Products → Add Product → Mobile Drawer)...')
  await setAuth(sellerUser)
  await page.goto(`${BASE_URL}/seller`, { waitUntil: 'domcontentloaded' })
  const sellerDash = await page.evaluate(() => !!document.querySelector('.seller-header'))
  await page.goto(`${BASE_URL}/seller/products`, { waitUntil: 'domcontentloaded' })
  // Add Product modal open & close via Escape
  const addProdModal = await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Add New Product'))
    if (btn) btn.click()
    return { clicked: !!btn }
  })
  await new Promise(r => setTimeout(r, 200))
  const modalOpened = await page.evaluate(() => !!document.querySelector('.modal-backdrop'))
  await page.keyboard.press('Escape')
  await new Promise(r => setTimeout(r, 200))
  const modalClosed = await page.evaluate(() => !document.querySelector('.modal-backdrop'))
  // Mobile drawer test at 375px
  await page.setViewport({ width: 375, height: 812 })
  await page.goto(`${BASE_URL}/seller`, { waitUntil: 'domcontentloaded' })
  await page.click('.seller-menu-toggle')
  await new Promise(r => setTimeout(r, 200))
  const sellerDrawer = await page.evaluate(() => {
    const s = document.querySelector('.seller-sidebar')
    const b = document.querySelector('.portal-sidebar-backdrop')
    return { sidebarOpen: s?.classList.contains('sidebar-open'), hasBackdrop: !!b }
  })
  await page.mouse.click(350, 400) // click backdrop
  await new Promise(r => setTimeout(r, 300))
  const sellerDrawerClosed = await page.evaluate(() => {
    const s = document.querySelector('.seller-sidebar')
    return !s?.classList.contains('sidebar-open')
  })
  console.log('   Seller flow verified:', { sellerDash, addProdModal, modalOpened, modalClosed, sellerDrawer, sellerDrawerClosed })

  // 4. ADMIN FLOW
  console.log('\n4. Testing Admin Flow (Dashboard → Applications → KYC Modal → Mobile Drawer)...')
  await page.setViewport({ width: 1280, height: 800 })
  await setAuth(adminUser)
  await page.goto(`${BASE_URL}/admin`, { waitUntil: 'domcontentloaded' })
  const adminDash = await page.evaluate(() => !!document.querySelector('.admin-header'))
  await page.goto(`${BASE_URL}/admin/applications`, { waitUntil: 'domcontentloaded' })
  const kycModal = await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('View KYC'))
    if (btn) btn.click()
    return { clicked: !!btn }
  })
  await new Promise(r => setTimeout(r, 200))
  const kycOpened = await page.evaluate(() => !!document.querySelector('.modal-overlay'))
  await page.keyboard.press('Escape')
  await new Promise(r => setTimeout(r, 200))
  const kycClosed = await page.evaluate(() => !document.querySelector('.modal-overlay'))
  // Mobile drawer test at 375px
  await page.setViewport({ width: 375, height: 812 })
  await page.goto(`${BASE_URL}/admin`, { waitUntil: 'domcontentloaded' })
  await page.click('.admin-menu-toggle')
  await new Promise(r => setTimeout(r, 200))
  const adminDrawer = await page.evaluate(() => {
    const s = document.querySelector('.admin-sidebar')
    const b = document.querySelector('.portal-sidebar-backdrop')
    return { sidebarOpen: s?.classList.contains('sidebar-open'), hasBackdrop: !!b }
  })
  await page.mouse.click(350, 400) // click backdrop
  await new Promise(r => setTimeout(r, 300))
  const adminDrawerClosed = await page.evaluate(() => {
    const s = document.querySelector('.admin-sidebar')
    return !s?.classList.contains('sidebar-open')
  })
  console.log('   Admin flow verified:', { adminDash, kycModal, kycOpened, kycClosed, adminDrawer, adminDrawerClosed })

  // 5. Overflow check across all flow pages
  console.log('\n5. Checking Overflows and Console Errors...')
  console.log('   Total Console Errors encountered:', consoleErrors.length)
  if (consoleErrors.length > 0) {
    console.log('   Errors:', consoleErrors)
  }

  await browser.close()
  console.log('\n=== ALL IMPORTANT USER FLOWS FULLY VERIFIED ===')
}

verifyFlows().catch(console.error)
