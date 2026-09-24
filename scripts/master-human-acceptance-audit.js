import puppeteer from 'puppeteer-core'
import fs from 'fs'
import path from 'path'

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const BASE_URL = 'http://127.0.0.1:3000'
const ARTIFACT_DIR = path.resolve('test-artifacts/acceptance-audit')
fs.mkdirSync(ARTIFACT_DIR, { recursive: true })

const VIEWPORTS = [
  { name: 'desktop_1920', width: 1920, height: 1080 },
  { name: 'desktop_1440', width: 1440, height: 900 },
  { name: 'desktop_1280', width: 1280, height: 800 },
  { name: 'tablet_1024', width: 1024, height: 768 },
  { name: 'tablet_768', width: 768, height: 1024 },
  { name: 'narrow_600', width: 600, height: 900 },
  { name: 'mobile_412', width: 412, height: 915 },
  { name: 'mobile_390', width: 390, height: 844 },
  { name: 'mobile_375', width: 375, height: 812 }
]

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

const pendingSellerUser = {
  id: 'usr-seller-03',
  email: 'pending_seller@shopnear.local',
  full_name: 'Vikram Singh',
  account_type: 'seller',
  mobile: '9811223344',
  seller_profile: {
    shop_name: 'Singh Grocery Mart',
    business_category: 'Groceries & Daily Essentials',
    shop_address: 'G-12, Sector 50 Central Market',
    city: 'Noida',
    verification_status: 'pending',
    trust_level: 'unverified'
  }
}

const adminUser = {
  id: 'usr-admin-01',
  email: 'admin@shopnear.local',
  full_name: 'Admin Moderator',
  account_type: 'admin'
}

async function runAcceptanceAudit() {
  console.log('=== STARTING MASTER HUMAN PRODUCT ACCEPTANCE AUDIT ===\n')
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  const page = await browser.newPage()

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

  const findings = {
    customerRoutes: {},
    customerJourney: {},
    sellerJourney: {},
    adminJourney: {},
    navigationAudit: {},
    visualAudit: {},
    trustAudit: {},
    mobileAudit: {},
    conversionAudit: {},
    defects: []
  }

  // 1. Establish origin
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' })

  // ----------------------------------------------------
  // PHASE 2 & 4: CUSTOMER PERSPECTIVE & JOURNEY
  // ----------------------------------------------------
  console.log('--- AUDITING CUSTOMER JOURNEY & FIRST IMPRESSIONS ---')
  await setAuth(null) // guest
  await page.setViewport({ width: 1440, height: 900 })
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 200))
  await page.screenshot({ path: path.join(ARTIFACT_DIR, '01_landing_desktop.png'), fullPage: false })

  // First Impression analysis
  const landingAnalysis = await page.evaluate(() => {
    const h1 = document.querySelector('h1')?.innerText
    const heroCtas = Array.from(document.querySelectorAll('.hero-actions a, .hero-actions button')).map(b => b.innerText.trim())
    const searchBar = document.querySelector('.hero-search-bar input')
    const valueProps = Array.from(document.querySelectorAll('.trust-item, .feature-card, .prop-card')).map(p => p.innerText.trim().slice(0, 80))
    return { h1, heroCtas, hasSearch: !!searchBar, valuePropsCount: valueProps.length }
  })
  findings.customerJourney.landing = landingAnalysis
  console.log('Landing Analysis:', landingAnalysis)

  // Login as Customer
  await setAuth(customerUser)

  // ROUTE-BY-ROUTE DETAILED CUSTOMER AUDIT
  const customerRoutes = [
    { route: '/customer', name: 'Dashboard' },
    { route: '/customer/products', name: 'Products Catalog' },
    { route: '/customer/products/prod-01', name: 'Product Details' },
    { route: '/customer/compare', name: 'Compare Matrix' },
    { route: '/customer/sellers', name: 'Stores Directory' },
    { route: '/customer/seller/seller-01', name: 'Seller Storefront' },
    { route: '/customer/cart', name: 'Cart' },
    { route: '/customer/checkout', name: 'Checkout' },
    { route: '/customer/orders', name: 'My Orders' },
    { route: '/customer/wishlist', name: 'Wishlist' },
    { route: '/customer/profile', name: 'Profile & Address' }
  ]

  for (const cr of customerRoutes) {
    console.log(`Auditing customer route: ${cr.name} (${cr.route})...`)
    await page.goto(`${BASE_URL}${cr.route}`, { waitUntil: 'domcontentloaded' })
    await new Promise(r => setTimeout(r, 200))
    await page.screenshot({ path: path.join(ARTIFACT_DIR, `cust_${cr.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}.png`) })

    const auditData = await page.evaluate(() => {
      const h1 = document.querySelector('h1')?.innerText || document.querySelector('h2')?.innerText
      const breadcrumb = document.querySelector('.breadcrumb-bar')?.innerText?.trim()
      const primaryBtn = document.querySelector('.btn-primary')?.innerText?.trim()
      const secondaryBtn = document.querySelector('.btn-outline, .btn-secondary')?.innerText?.trim()
      const cards = document.querySelectorAll('.product-card, .stat-card, .seller-directory-card, .order-card').length
      const tables = document.querySelectorAll('table').length
      const emptyState = document.querySelector('.empty-state-card')?.innerText?.trim()
      const trustSignals = Array.from(document.querySelectorAll('.status-pill, .product-trust-callout, .loc-pin-icon, .verified-badge')).map(t => (t.innerText || t.textContent || '').trim()).filter(Boolean)
      const scrollOverflow = document.documentElement.scrollWidth > window.innerWidth

      return {
        h1,
        breadcrumb,
        primaryBtn,
        secondaryBtn,
        cardsCount: cards,
        tablesCount: tables,
        hasEmptyState: !!emptyState,
        emptyStateText: emptyState?.slice(0, 100),
        trustSignalsCount: trustSignals.length,
        hasOverflow: scrollOverflow
      }
    })
    findings.customerRoutes[cr.route] = auditData
  }

  // ----------------------------------------------------
  // PHASE 5: SELLER JOURNEY AUDIT
  // ----------------------------------------------------
  console.log('\n--- AUDITING SELLER JOURNEY ---')
  // 1. Pending Seller State
  await setAuth(pendingSellerUser)
  await page.goto(`${BASE_URL}/seller/pending`, { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 200))
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'seller_pending_desktop.png') })
  const sellerPendingCheck = await page.evaluate(() => {
    return {
      title: document.querySelector('h1, h2')?.innerText,
      explanation: document.querySelector('.pending-card p, .auth-card p')?.innerText,
      hasReturnLink: !!document.querySelector('a[href="/"]')
    }
  })
  findings.sellerJourney.pending = sellerPendingCheck

  // 2. Approved Seller Dashboard & Products
  await setAuth(sellerUser)
  const sellerRoutes = [
    { route: '/seller', name: 'Dashboard' },
    { route: '/seller/products', name: 'Products' },
    { route: '/seller/orders', name: 'Orders' },
    { route: '/seller/reviews', name: 'Reviews' },
    { route: '/seller/premium', name: 'Premium Tier' },
    { route: '/seller/profile', name: 'Store Profile' },
    { route: '/seller/settings', name: 'Settings' }
  ]

  for (const sr of sellerRoutes) {
    await page.goto(`${BASE_URL}${sr.route}`, { waitUntil: 'domcontentloaded' })
    await new Promise(r => setTimeout(r, 200))
    await page.screenshot({ path: path.join(ARTIFACT_DIR, `seller_${sr.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}.png`) })
    const data = await page.evaluate(() => {
      const h1 = document.querySelector('h1')?.innerText
      const actions = Array.from(document.querySelectorAll('.portal-page-header button, .portal-page-header a')).map(b => b.innerText.trim())
      const tables = document.querySelectorAll('table').length
      return { h1, actions, tables }
    })
    findings.sellerJourney[sr.route] = data
  }

  // ----------------------------------------------------
  // PHASE 6: ADMIN JOURNEY AUDIT
  // ----------------------------------------------------
  console.log('\n--- AUDITING ADMIN JOURNEY ---')
  await setAuth(adminUser)
  const adminRoutes = [
    { route: '/admin', name: 'Dashboard' },
    { route: '/admin/applications', name: 'Applications KYC' },
    { route: '/admin/products', name: 'Product Moderation' },
    { route: '/admin/sellers', name: 'Sellers Directory' },
    { route: '/admin/customers', name: 'Customers Directory' },
    { route: '/admin/promotions', name: 'Promotions' },
    { route: '/admin/reports', name: 'Incident Reports' },
    { route: '/admin/audit', name: 'Security Audit Logs' }
  ]

  for (const ar of adminRoutes) {
    await page.goto(`${BASE_URL}${ar.route}`, { waitUntil: 'domcontentloaded' })
    await new Promise(r => setTimeout(r, 200))
    await page.screenshot({ path: path.join(ARTIFACT_DIR, `admin_${ar.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}.png`) })
    const data = await page.evaluate(() => {
      const h1 = document.querySelector('h1')?.innerText
      const tables = document.querySelectorAll('table').length
      const filterPills = document.querySelectorAll('.filter-chip, .status-pill').length
      return { h1, tables, filterPills }
    })
    findings.adminJourney[ar.route] = data
  }

  // ----------------------------------------------------
  // PHASE 7: NAVIGATION RETURN PATHS & BREADCRUMBS
  // ----------------------------------------------------
  console.log('\n--- AUDITING NAVIGATION RETURN PATHS & BREADCRUMBS ---')
  await setAuth(customerUser)
  const deepRoutes = [
    { route: '/customer/products/prod-01', target: 'Catalog' },
    { route: '/customer/compare', target: 'Catalog' },
    { route: '/customer/seller/seller-01', target: 'Stores' },
    { route: '/customer/cart', target: 'Products' },
    { route: '/customer/checkout', target: 'Cart' },
    { route: '/customer/orders', target: 'Dashboard' }
  ]

  for (const dr of deepRoutes) {
    await page.goto(`${BASE_URL}${dr.route}`, { waitUntil: 'domcontentloaded' })
    const returnCheck = await page.evaluate(() => {
      const breadcrumb = document.querySelector('.breadcrumb-bar a')
      const backLink = Array.from(document.querySelectorAll('a, button')).find(el => el.innerText.includes('← Back') || el.innerText.includes('Continue Shopping'))
      const logoLink = document.querySelector('.brand-logo')?.getAttribute('href')
      const dashNav = Array.from(document.querySelectorAll('.nav-link')).find(n => n.innerText.includes('Dashboard'))
      return {
        breadcrumbHref: breadcrumb ? breadcrumb.getAttribute('href') : null,
        breadcrumbText: breadcrumb ? breadcrumb.innerText.trim() : null,
        backLinkText: backLink ? backLink.innerText.trim() : null,
        hasDashboardNav: !!dashNav,
        logoHref: logoLink
      }
    })
    findings.navigationAudit[dr.route] = returnCheck
  }

  // ----------------------------------------------------
  // PHASE 8 & 10: MOBILE-FIRST EXPERIENCE (375px, 390px, 412px)
  // ----------------------------------------------------
  console.log('\n--- AUDITING MOBILE-FIRST UX (375px, 390px, 412px) ---')
  const mobileVps = [
    { name: 'mobile_375x812', width: 375, height: 812 },
    { name: 'mobile_390x844', width: 390, height: 844 },
    { name: 'mobile_412x915', width: 412, height: 915 }
  ]

  for (const mv of mobileVps) {
    await page.setViewport({ width: mv.width, height: mv.height })
    await page.goto(`${BASE_URL}/customer/products`, { waitUntil: 'domcontentloaded' })
    await page.screenshot({ path: path.join(ARTIFACT_DIR, `mobile_${mv.name}_products.png`) })
    await page.goto(`${BASE_URL}/customer/cart`, { waitUntil: 'domcontentloaded' })
    await page.screenshot({ path: path.join(ARTIFACT_DIR, `mobile_${mv.name}_cart.png`) })
  }

  // Save findings JSON
  fs.writeFileSync(path.join(ARTIFACT_DIR, 'human_acceptance_audit_data.json'), JSON.stringify(findings, null, 2))
  console.log(`\nHuman Acceptance Audit complete! Artifacts saved to ${ARTIFACT_DIR}`)

  await browser.close()
  return findings
}

runAcceptanceAudit().catch(console.error)
