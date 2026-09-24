import puppeteer from 'puppeteer-core'
import fs from 'fs'
import path from 'path'

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const BASE_URL = 'http://127.0.0.1:3000'
const AUDIT_DIR = path.resolve('test-artifacts/product-success-audit')
fs.mkdirSync(AUDIT_DIR, { recursive: true })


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
  full_name: 'Mohan Lal Verma',
  account_type: 'seller',
  mobile: '9899112233',
  seller_profile: {
    shop_name: 'Apex Mobile Care & Gadgets',
    business_category: 'Mobiles & Accessories',
    shop_address: 'B-12, Basement Plaza, Atta Market, Sector 27',
    city: 'Noida',
    verification_status: 'pending'
  }
}

const rejectedSellerUser = {
  id: 'usr-seller-04',
  email: 'rejected_seller@shopnear.local',
  full_name: 'Vikram Rajput',
  account_type: 'seller',
  mobile: '9822334455',
  seller_profile: {
    shop_name: 'Quick Fix Auto & Hardware',
    business_category: 'Automotive & Tools',
    shop_address: 'Khasra 42, Mamura Industrial Road',
    city: 'Noida',
    verification_status: 'rejected'
  }
}

const adminUser = {
  id: 'usr-admin-01',
  email: 'admin@shopnear.local',
  full_name: 'System Administrator',
  account_type: 'admin',
  mobile: '9800000000'
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function deepInspection() {
  console.log('=== DEEP PRODUCT & USABILITY INSPECTION ===\n')

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  const page = await browser.newPage()
  const issues = []

  function reportIssue(category, portal, route, severity, title, detail) {
    issues.push({ category, portal, route, severity, title, detail })
    console.log(`[${severity}] [${portal}] ${title} (${route})`)
  }

  async function setSession(u) {
    if (page.url() === 'about:blank') {
      await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' })
    }
    await page.evaluate((usr) => {
      if (usr) {
        localStorage.setItem('shopnear_current_user', JSON.stringify(usr))
      } else {
        localStorage.removeItem('shopnear_current_user')
      }
    }, u)
  }

  // TEST 1: Public Header Anchor links on non-root pages
  await setSession(null)
  await page.goto(`${BASE_URL}/about`, { waitUntil: 'networkidle0' })
  const anchorLinksOnAbout = await page.$$eval('.public-nav a[href^="#"]', (links) =>
    links.map((a) => ({ text: a.innerText.trim(), href: a.getAttribute('href') }))
  )
  if (anchorLinksOnAbout.length > 0) {
    reportIssue(
      'Navigation',
      'Public',
      '/about',
      'P2',
      'Broken Anchor Navigation on Sub-Pages',
      `Public nav has anchor links ${JSON.stringify(anchorLinksOnAbout)} that only work on "/" but fail or do nothing on "/about" or other public routes.`
    )
  }

  // TEST 2: Customer Navigation Hierarchy (Where is Dashboard/Home?)
  await setSession(customerUser)
  await page.goto(`${BASE_URL}/customer/products`, { waitUntil: 'networkidle0' })
  const navLinks = await page.$$eval('.customer-nav a', (links) => links.map((a) => a.innerText.trim()))
  console.log('Customer nav links:', navLinks)
  const hasExplicitHome = navLinks.some((t) => /home|dashboard/i.test(t))
  if (!hasExplicitHome) {
    reportIssue(
      'Information Architecture',
      'Customer',
      '/customer/*',
      'P1',
      'No Explicit "Home" or "Dashboard" Link in Customer Nav',
      `Customer navigation bar only has "Nearby Products", "Compare", "Stores", "Orders", "Saved". Users on subpages (products, compare, stores) have no visible "Home" or "Dashboard" nav item; only the brand logo acts as home, which many users do not know is clickable.`
    )
  }

  // TEST 3: Customer Mobile Nav Drawer Links
  await page.setViewport({ width: 375, height: 812 })
  await page.goto(`${BASE_URL}/customer/products`, { waitUntil: 'networkidle0' })
  await page.click('.mobile-toggle-btn')
  await sleep(250)
  const mobileDrawerLinks = await page.$$eval('.mobile-nav-links a', (links) => links.map((a) => a.innerText.trim()))
  console.log('Mobile drawer links:', mobileDrawerLinks)
  const mobileHasHome = mobileDrawerLinks.some((t) => /home|dashboard/i.test(t))
  if (!mobileHasHome) {
    reportIssue(
      'Information Architecture',
      'Customer',
      '/customer/*',
      'P1',
      'Mobile Navigation Drawer Lacks "Dashboard / Home" Entry',
      `Mobile drawer contains "Nearby Products", "Compare Shops", "Local Stores", "My Orders", "Saved Wishlist", "Profile & Address Book", but no "Home" / "Dashboard" link to return to the main customer hub.`
    )
  }

  // TEST 4: Customer Compare Page Navigation & Breadcrumb
  await page.setViewport({ width: 1280, height: 800 })
  await page.goto(`${BASE_URL}/customer/compare`, { waitUntil: 'networkidle0' })
  const compareNav = await page.evaluate(() => {
    const breadcrumb = document.querySelector('.breadcrumb-bar, .breadcrumb')
    const backBtn = document.querySelector('a[href^="←"], .back-btn')
    const compareCardCount = document.querySelectorAll('.comparison-product-card, .comparison-col, td, th').length
    return {
      hasBreadcrumb: !!breadcrumb,
      hasBackBtn: !!backBtn,
      compareCardCount
    }
  })
  console.log('Compare page nav check:', compareNav)
  if (!compareNav.hasBreadcrumb && !compareNav.hasBackBtn) {
    reportIssue(
      'Navigation',
      'Customer',
      '/customer/compare',
      'P2',
      'Compare Matrix Missing Contextual Return/Back Breadcrumb',
      'Compare Matrix has no "← Back to Products" or breadcrumb bar. While top nav is present, deep comparison workflows typically require an immediate contextual return to catalog.'
    )
  }

  // TEST 5: Customer Product Details Navigation & Wishlist/Compare action
  await page.goto(`${BASE_URL}/customer/products/p1`, { waitUntil: 'networkidle0' })
  const prodDetailActions = await page.evaluate(() => {
    const breadcrumb = document.querySelector('.breadcrumb-bar a')
    const breadcrumbText = breadcrumb ? breadcrumb.innerText.trim() : null
    const addToCartBtn = document.querySelector('.btn-primary')
    const wishlistBtn = document.querySelector('button[title*="wishlist" i], button[aria-label*="wishlist" i], .btn-wishlist')
    const compareBtn = document.querySelector('button[title*="compare" i], button[aria-label*="compare" i], .btn-compare')
    return {
      breadcrumbText,
      hasAddToCart: !!addToCartBtn,
      hasWishlist: !!wishlistBtn,
      hasCompare: !!compareBtn
    }
  })
  console.log('Product details actions:', prodDetailActions)

  // TEST 6: Store Directory Search & Category Filter
  await page.goto(`${BASE_URL}/customer/sellers`, { waitUntil: 'networkidle0' })
  const storesAnalysis = await page.evaluate(() => {
    const searchInput = document.querySelector('input[type="text"], input[type="search"]')
    const categoryFilters = document.querySelectorAll('.filter-chip, .category-pill, select')
    const sellerCards = document.querySelectorAll('.seller-card, .store-card, .seller-directory-card')
    return {
      hasSearch: !!searchInput,
      filterCount: categoryFilters.length,
      sellerCardCount: sellerCards.length
    }
  })
  console.log('Stores directory analysis:', storesAnalysis)
  if (!storesAnalysis.hasSearch) {
    reportIssue(
      'Customer UX',
      'Customer',
      '/customer/sellers',
      'P2',
      'Stores Directory Lacks Merchant Search Bar',
      'The local stores page (/customer/sellers) lists verified neighborhood stores but has no quick search bar to filter stores by name, locality, or category.'
    )
  }

  // TEST 7: Cart Page Empty State & Continue Shopping Action
  await page.evaluate(() => {
    localStorage.removeItem('shopnear_cart')
  })
  await page.goto(`${BASE_URL}/customer/cart`, { waitUntil: 'networkidle0' })
  const cartEmptyCheck = await page.evaluate(() => {
    const emptyBox = document.querySelector('.empty-state-card, .empty-state-box')
    const continueShoppingBtn = document.querySelector('a[href*="/customer/products"], a[href*="/customer"]')
    return {
      hasEmptyBox: !!emptyBox,
      hasContinueBtn: !!continueShoppingBtn,
      continueText: continueShoppingBtn ? continueShoppingBtn.innerText.trim() : null
    }
  })
  console.log('Cart empty state:', cartEmptyCheck)

  // TEST 8: Checkout Page Form Validation & Back Button
  await page.goto(`${BASE_URL}/customer/checkout`, { waitUntil: 'networkidle0' })
  const checkoutNav = await page.evaluate(() => {
    const backBtn = document.querySelector('a[href*="/customer/cart"], .breadcrumb-bar, .back-btn')
    const submitBtn = document.querySelector('button[type="submit"]')
    return {
      hasBackToCart: !!backBtn,
      submitText: submitBtn ? submitBtn.innerText.trim() : null
    }
  })
  console.log('Checkout page check:', checkoutNav)
  if (!checkoutNav.hasBackToCart) {
    reportIssue(
      'Navigation',
      'Customer',
      '/customer/checkout',
      'P2',
      'Checkout Page Missing "← Back to Cart" Navigation Link',
      'Customers entering checkout have no contextual "← Back to Bag / Cart" link above the delivery form if they want to review items before confirming Cash on Delivery.'
    )
  }

  // TEST 9: Orders Page Empty State & Filter
  await page.goto(`${BASE_URL}/customer/orders`, { waitUntil: 'networkidle0' })
  const ordersCheck = await page.evaluate(() => {
    const orderCards = document.querySelectorAll('.order-card, .orders-pipeline-list > div, .orders-table tr')
    const filterTabs = document.querySelectorAll('.filter-chip, .portal-filter-tab')
    return { orderCount: orderCards.length, filterCount: filterTabs.length }
  })
  console.log('Orders page check:', ordersCheck)

  // TEST 10: Wishlist Move to Cart immediate feedback
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('shopnear_mock_db') || '{}')
    state.wishlist = ['p1']
    localStorage.setItem('shopnear_mock_db', JSON.stringify(state))
  })
  await page.goto(`${BASE_URL}/customer/wishlist`, { waitUntil: 'networkidle0' })
  const wishlistCheck = await page.evaluate(() => {
    const moveBtn = document.querySelector('.portal-btn-primary')
    const moveText = moveBtn ? moveBtn.innerText.trim() : null
    return { moveText }
  })
  console.log('Wishlist move action:', wishlistCheck)

  // TEST 11: Seller Application Status & Pending States
  await setSession(pendingSellerUser)
  await page.goto(`${BASE_URL}/seller/pending`, { waitUntil: 'networkidle0' })
  const pendingCheck = await page.evaluate(() => {
    const h1 = document.querySelector('h1')
    const returnHome = document.querySelector('a[href="/"], a[href="/login"]')
    const signoutBtn = document.querySelector('button, a[href*="logout"]')
    return {
      title: h1 ? h1.innerText.trim() : null,
      hasReturnHome: !!returnHome,
      hasSignout: !!signoutBtn
    }
  })
  console.log('Seller pending state check:', pendingCheck)

  await setSession(rejectedSellerUser)
  await page.goto(`${BASE_URL}/seller/application-status`, { waitUntil: 'networkidle0' })
  const rejectedCheck = await page.evaluate(() => {
    const h1 = document.querySelector('h1')
    const appealBtn = document.querySelector('.btn-primary, button[type="submit"]')
    return {
      title: h1 ? h1.innerText.trim() : null,
      appealText: appealBtn ? appealBtn.innerText.trim() : null
    }
  })
  console.log('Seller rejected state check:', rejectedCheck)

  // TEST 12: Seller Sidebar Navigation on Mobile
  await setSession(sellerUser)
  await page.setViewport({ width: 375, height: 812 })
  await page.goto(`${BASE_URL}/seller`, { waitUntil: 'networkidle0' })
  const sellerMenuToggle = await page.$('.seller-menu-toggle')
  if (sellerMenuToggle) {
    await sellerMenuToggle.click()
    await sleep(250)
    const sellerDrawerCheck = await page.evaluate(() => {
      const sidebar = document.querySelector('.seller-sidebar')
      const isOpen = sidebar ? sidebar.classList.contains('sidebar-open') : false
      const backdrop = document.querySelector('.seller-sidebar-backdrop, .sidebar-backdrop')
      return { isOpen, hasBackdrop: !!backdrop }
    })
    console.log('Seller mobile sidebar check:', sellerDrawerCheck)
    if (sellerDrawerCheck.isOpen && !sellerDrawerCheck.hasBackdrop) {
      reportIssue(
        'Navigation',
        'Seller',
        '/seller/*',
        'P2',
        'Seller Portal Mobile Sidebar Lacks Dimmed Backdrop Overlay',
        'When the hamburger menu is tapped in Seller portal on mobile, the sidebar opens over content without a backdrop overlay, making clicking outside to dismiss unavailable.'
      )
    }
  }

  // TEST 13: Admin Sidebar Navigation on Mobile
  await setSession(adminUser)
  await page.setViewport({ width: 375, height: 812 })
  await page.goto(`${BASE_URL}/admin`, { waitUntil: 'networkidle0' })
  const adminMenuToggle = await page.$('.admin-menu-toggle')
  if (adminMenuToggle) {
    await adminMenuToggle.click()
    await sleep(250)
    const adminDrawerCheck = await page.evaluate(() => {
      const sidebar = document.querySelector('.admin-sidebar')
      const isOpen = sidebar ? sidebar.classList.contains('sidebar-open') : false
      const backdrop = document.querySelector('.admin-sidebar-backdrop, .sidebar-backdrop')
      return { isOpen, hasBackdrop: !!backdrop }
    })
    console.log('Admin mobile sidebar check:', adminDrawerCheck)
    if (adminDrawerCheck.isOpen && !adminDrawerCheck.hasBackdrop) {
      reportIssue(
        'Navigation',
        'Admin',
        '/admin/*',
        'P2',
        'Admin Portal Mobile Sidebar Lacks Dimmed Backdrop Overlay',
        'When opening the admin navigation sidebar on mobile, there is no backdrop overlay behind it to dim the content or dismiss on tap.'
      )
    }
  }

  // TEST 14: Keyboard Accessibility / Escape Key on Modals
  await setSession(adminUser)
  await page.setViewport({ width: 1280, height: 800 })
  await page.goto(`${BASE_URL}/admin/applications`, { waitUntil: 'networkidle0' })
  const kycBtn = await page.$('.portal-table button')
  if (kycBtn) {
    await kycBtn.click()
    await sleep(200)
    await page.keyboard.press('Escape')
    await sleep(200)
    const modalStillOpen = await page.evaluate(() => !!document.querySelector('.modal-overlay'))
    console.log('Admin KYC modal closed on Escape:', !modalStillOpen)
    if (modalStillOpen) {
      reportIssue(
        'Accessibility',
        'Admin',
        '/admin/applications',
        'P2',
        'Modal Dialogs Do Not Close on Escape Key Press',
        'Pressing the physical Escape key when an admin or seller modal is open does not dismiss the modal, violating standard desktop keyboard accessibility guidelines.'
      )
    }
  }

  // TEST 15: Seller Add Product Modal Escape key
  await setSession(sellerUser)
  await page.goto(`${BASE_URL}/seller/products`, { waitUntil: 'networkidle0' })
  const addProdBtn = await page.$('.portal-page-header button')
  if (addProdBtn) {
    await addProdBtn.click()
    await sleep(200)
    await page.keyboard.press('Escape')
    await sleep(200)
    const addModalOpen = await page.evaluate(() => !!document.querySelector('.modal-backdrop'))
    console.log('Seller Add Product modal closed on Escape:', !addModalOpen)
    if (addModalOpen) {
      reportIssue(
        'Accessibility',
        'Seller',
        '/seller/products',
        'P2',
        'Seller Add/Edit Product Modal Does Not Close on Escape Key Press',
        'Pressing Escape does not close the product entry modal, requiring user to manually click the small Cancel or ✕ icon.'
      )
    }
  }

  // TEST 16: Check touch targets on buttons (< 40px)
  await page.setViewport({ width: 375, height: 812 })
  await setSession(customerUser)
  await page.goto(`${BASE_URL}/customer/products`, { waitUntil: 'networkidle0' })
  const smallTouchTargets = await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button, a.btn, input, select'))
    const small = []
    for (const b of btns) {
      const rect = b.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0 && (rect.width < 32 || rect.height < 32)) {
        small.push({ text: b.innerText.trim() || b.className, w: Math.round(rect.width), h: Math.round(rect.height) })
      }
    }
    return small
  })
  console.log('Small touch targets found:', smallTouchTargets.length)
  if (smallTouchTargets.length > 0) {
    reportIssue(
      'Accessibility',
      'Customer',
      '/customer/products',
      'P3',
      'Interactive Controls with Sub-32px Touch Targets on Mobile',
      `Found ${smallTouchTargets.length} interactive elements with dimensions under 32px: ${JSON.stringify(smallTouchTargets.slice(0, 3))}`
    )
  }

  // TEST 17: Public Landing Page CTA clarity & guest experience
  await setSession(null)
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle0' })
  const landingGuestActions = await page.evaluate(() => {
    const heroBtn = document.querySelector('.hero-actions .btn-primary, .hero-search-box button')
    const catCards = Array.from(document.querySelectorAll('.category-card')).map((c) => ({
      name: c.innerText.trim(),
      href: c.getAttribute('href') || (c.querySelector('a') ? c.querySelector('a').getAttribute('href') : null)
    }))
    return {
      heroBtnText: heroBtn ? heroBtn.innerText.trim() : null,
      catCardsCount: catCards.length,
      sampleCatHref: catCards[0] ? catCards[0].href : null
    }
  })
  console.log('Landing guest actions:', landingGuestActions)

  // Write findings to JSON
  fs.writeFileSync(
    path.join(AUDIT_DIR, 'deep_inspection_issues.json'),
    JSON.stringify(issues, null, 2)
  )

  console.log(`\nDeep inspection complete! Identified ${issues.length} human-level product defects.`)
  await browser.close()
}

deepInspection().catch(console.error)
