import puppeteer from 'puppeteer-core'
import fs from 'fs'

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const BASE_URL = 'http://127.0.0.1:3000'

// 9 Viewports required by prompt:
// 1920x1080, 1440x900, 1280x800, 1024x768, 768x1024, 600x900, 412x915, 390x844, 375x812
const VIEWPORTS = [
  { name: 'desktop_1920x1080', width: 1920, height: 1080 },
  { name: 'desktop_1440x900', width: 1440, height: 900 },
  { name: 'desktop_1280x800', width: 1280, height: 800 },
  { name: 'tablet_1024x768', width: 1024, height: 768 },
  { name: 'tablet_768x1024', width: 768, height: 1024 },
  { name: 'narrow_600x900', width: 600, height: 900 },
  { name: 'mobile_412x915', width: 412, height: 915 },
  { name: 'mobile_390x844', width: 390, height: 844 },
  { name: 'mobile_375x812', width: 375, height: 812 }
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

const adminUser = {
  id: 'usr-admin-01',
  email: 'admin@shopnear.local',
  full_name: 'Admin Moderator',
  account_type: 'admin'
}

async function runVerification() {
  console.log('=== STARTING CONTROLLED VERIFICATION ===')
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

  // Initial load to establish origin
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' })

  const results = {
    viewports: VIEWPORTS.map(v => `${v.name} (${v.width}x${v.height})`),
    responsiveOverflows: [],
    tests: {}
  }

  // 1. Check Responsive Overflows across all 9 viewports for primary routes
  const testRoutes = [
    { route: '/', auth: null },
    { route: '/about', auth: null },
    { route: '/customer', auth: customerUser },
    { route: '/customer/products', auth: customerUser },
    { route: '/customer/compare', auth: customerUser },
    { route: '/customer/products/prod-01', auth: customerUser },
    { route: '/customer/cart', auth: customerUser },
    { route: '/customer/sellers', auth: customerUser },
    { route: '/seller/products', auth: sellerUser },
    { route: '/admin/applications', auth: adminUser }
  ]

  console.log('\n--- 1. Testing 9 Viewports for Horizontal Overflows ---')
  for (const vp of VIEWPORTS) {
    await page.setViewport({ width: vp.width, height: vp.height })
    for (const r of testRoutes) {
      await setAuth(r.auth)
      await page.goto(`${BASE_URL}${r.route}`, { waitUntil: 'domcontentloaded' })
      await new Promise(res => setTimeout(res, 80))
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth
      })
      if (overflow) {
        results.responsiveOverflows.push({ viewport: vp.name, width: vp.width, height: vp.height, route: r.route })
        console.log(`[OVERFLOW] ${vp.name} (${vp.width}px) on ${r.route}`)
      }
    }
  }
  console.log(`Responsive overflow check complete: ${results.responsiveOverflows.length} overflows found across ${VIEWPORTS.length * testRoutes.length} checks.`)

  // 2. DEF-001: Desktop customer nav has clickable "Dashboard" link
  console.log('\n--- 2. Testing DEF-001 (Customer Desktop Nav Dashboard Link) ---')
  await page.setViewport({ width: 1440, height: 900 })
  await setAuth(customerUser)
  await page.goto(`${BASE_URL}/customer/products`, { waitUntil: 'domcontentloaded' })
  await new Promise(res => setTimeout(res, 200))
  const def001 = await page.evaluate(() => {
    const navLinks = Array.from(document.querySelectorAll('.customer-nav a'))
    const dashLink = navLinks.find((a) => a.innerText.includes('Dashboard'))
    return {
      found: !!dashLink,
      href: dashLink ? dashLink.getAttribute('href') : null,
      text: dashLink ? dashLink.innerText.trim() : null
    }
  })
  results.tests['DEF-001'] = def001
  console.log('DEF-001 Result:', def001)

  // 3. DEF-002: Mobile drawer has "Customer Dashboard" link
  console.log('\n--- 3. Testing DEF-002 (Customer Mobile Drawer Dashboard Link) ---')
  await page.setViewport({ width: 375, height: 812 })
  await page.goto(`${BASE_URL}/customer/products`, { waitUntil: 'domcontentloaded' })
  await page.click('.mobile-toggle-btn')
  await new Promise(res => setTimeout(res, 200))
  const def002 = await page.evaluate(() => {
    const drawer = document.querySelector('.mobile-nav-drawer')
    if (!drawer) return { found: false, error: 'drawer not open' }
    const drawerLinks = Array.from(drawer.querySelectorAll('.mobile-nav-link'))
    const dashLink = drawerLinks.find((a) => a.innerText.includes('Customer Dashboard'))
    return {
      found: !!dashLink,
      href: dashLink ? dashLink.getAttribute('href') : null,
      text: dashLink ? dashLink.innerText.trim() : null
    }
  })
  results.tests['DEF-002'] = def002
  console.log('DEF-002 Result:', def002)

  // 4. DEF-003: Public anchor links from /about
  console.log('\n--- 4. Testing DEF-003 (Public Navigation Anchors from /about) ---')
  await page.setViewport({ width: 1440, height: 900 })
  await setAuth(null)
  await page.goto(`${BASE_URL}/about`, { waitUntil: 'domcontentloaded' })
  await new Promise(res => setTimeout(res, 200))
  const def003 = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('.public-nav a'))
    const howItWorks = links.find((a) => a.innerText.includes('How It Works'))
    const compareMatrix = links.find((a) => a.innerText.includes('Compare Matrix'))
    return {
      howItWorksHref: howItWorks ? howItWorks.getAttribute('href') : null,
      compareMatrixHref: compareMatrix ? compareMatrix.getAttribute('href') : null,
      correct: howItWorks?.getAttribute('href') === '/#how-it-works' && compareMatrix?.getAttribute('href') === '/#compare-showcase'
    }
  })
  results.tests['DEF-003'] = def003
  console.log('DEF-003 Result:', def003)

  // 5. DEF-004: Compare matrix breadcrumb bar
  console.log('\n--- 5. Testing DEF-004 (Compare Matrix Breadcrumb) ---')
  await setAuth(customerUser)
  await page.goto(`${BASE_URL}/customer/compare`, { waitUntil: 'domcontentloaded' })
  await new Promise(res => setTimeout(res, 200))
  const def004 = await page.evaluate(() => {
    const breadcrumb = document.querySelector('.breadcrumb-bar')
    const backLink = breadcrumb ? breadcrumb.querySelector('a') : null
    return {
      hasBreadcrumb: !!breadcrumb,
      backLinkHref: backLink ? backLink.getAttribute('href') : null,
      backLinkText: backLink ? backLink.innerText.trim() : null
    }
  })
  results.tests['DEF-004'] = def004
  console.log('DEF-004 Result:', def004)

  // 6. DEF-005: Product details wishlist button toggle
  console.log('\n--- 6. Testing DEF-005 (Product Details Wishlist Toggle) ---')
  await page.goto(`${BASE_URL}/customer/products/prod-01`, { waitUntil: 'domcontentloaded' })
  await new Promise(res => setTimeout(res, 200))
  const def005Initial = await page.evaluate(() => {
    const secondaryBtns = Array.from(document.querySelectorAll('.details-secondary-actions button'))
    const wishBtn = secondaryBtns.find((b) => b.innerText.includes('Wishlist'))
    return {
      found: !!wishBtn,
      initialText: wishBtn ? wishBtn.innerText.trim() : null
    }
  })
  await page.evaluate(() => {
    const secondaryBtns = Array.from(document.querySelectorAll('.details-secondary-actions button'))
    const wishBtn = secondaryBtns.find((b) => b.innerText.includes('Wishlist'))
    if (wishBtn) wishBtn.click()
  })
  await new Promise(res => setTimeout(res, 300))
  const def005Toggled = await page.evaluate(() => {
    const secondaryBtns = Array.from(document.querySelectorAll('.details-secondary-actions button'))
    const wishBtn = secondaryBtns.find((b) => b.innerText.includes('Wishlist'))
    const toast = document.querySelector('.toast-notification')
    return {
      toggledText: wishBtn ? wishBtn.innerText.trim() : null,
      toast: toast ? toast.innerText.trim() : null
    }
  })
  results.tests['DEF-005'] = { initial: def005Initial, toggled: def005Toggled }
  console.log('DEF-005 Result:', results.tests['DEF-005'])

  // 7. DEF-006: Cart page populated "Continue Shopping" CTA
  console.log('\n--- 7. Testing DEF-006 (Cart Page Continue Shopping) ---')
  // Add item to cart first
  await page.evaluate(() => {
    const addBtn = document.querySelector('.details-buy-action-buttons button')
    if (addBtn) addBtn.click()
  })
  await page.goto(`${BASE_URL}/customer/cart`, { waitUntil: 'domcontentloaded' })
  await new Promise(res => setTimeout(res, 200))
  const def006 = await page.evaluate(() => {
    const summaryCard = document.querySelector('.cart-summary-sidebar')
    const continueBtn = summaryCard ? Array.from(summaryCard.querySelectorAll('a')).find((a) => a.innerText.includes('Continue Shopping')) : null
    return {
      found: !!continueBtn,
      href: continueBtn ? continueBtn.getAttribute('href') : null,
      text: continueBtn ? continueBtn.innerText.trim() : null
    }
  })
  results.tests['DEF-006'] = def006
  console.log('DEF-006 Result:', def006)

  // 8. DEF-007: Stores page category filter chips
  console.log('\n--- 8. Testing DEF-007 (Local Stores Category Filter Chips) ---')
  await page.goto(`${BASE_URL}/customer/sellers`, { waitUntil: 'domcontentloaded' })
  await new Promise(res => setTimeout(res, 200))
  const def007 = await page.evaluate(() => {
    const chipsRow = document.querySelector('.filter-chips-row')
    const chips = chipsRow ? Array.from(chipsRow.querySelectorAll('.filter-chip')).map((c) => c.innerText.trim()) : []
    return {
      foundChipsRow: !!chipsRow,
      chipCount: chips.length,
      chips
    }
  })
  results.tests['DEF-007'] = def007
  console.log('DEF-007 Result:', def007)

  // 9. DEF-008: Seller portal mobile sidebar backdrop & styling
  console.log('\n--- 9. Testing DEF-008 (Seller Portal Mobile Sidebar Backdrop) ---')
  await page.setViewport({ width: 375, height: 812 })
  await setAuth(sellerUser)
  await page.goto(`${BASE_URL}/seller`, { waitUntil: 'domcontentloaded' })
  await new Promise(res => setTimeout(res, 200))
  await page.click('.seller-menu-toggle')
  await new Promise(res => setTimeout(res, 200))
  const def008 = await page.evaluate(() => {
    const backdrop = document.querySelector('.portal-sidebar-backdrop')
    if (!backdrop) return { exists: false }
    const style = window.getComputedStyle(backdrop)
    return {
      exists: true,
      position: style.position,
      zIndex: style.zIndex,
      background: style.backgroundColor,
      width: style.width,
      height: style.height,
      display: style.display,
      isStyled: style.position === 'fixed'
    }
  })
  results.tests['DEF-008'] = def008
  console.log('DEF-008 Result:', def008)

  // 10. DEF-009: Admin portal mobile sidebar backdrop & styling
  console.log('\n--- 10. Testing DEF-009 (Admin Portal Mobile Sidebar Backdrop) ---')
  await setAuth(adminUser)
  await page.goto(`${BASE_URL}/admin`, { waitUntil: 'domcontentloaded' })
  await new Promise(res => setTimeout(res, 200))
  await page.click('.admin-menu-toggle')
  await new Promise(res => setTimeout(res, 200))
  const def009 = await page.evaluate(() => {
    const backdrop = document.querySelector('.portal-sidebar-backdrop')
    if (!backdrop) return { exists: false }
    const style = window.getComputedStyle(backdrop)
    return {
      exists: true,
      position: style.position,
      zIndex: style.zIndex,
      background: style.backgroundColor,
      width: style.width,
      height: style.height,
      display: style.display,
      isStyled: style.position === 'fixed'
    }
  })
  results.tests['DEF-009'] = def009
  console.log('DEF-009 Result:', def009)

  // 11. DEF-010: Escape key closes modals
  console.log('\n--- 11. Testing DEF-010 (Escape Key Dismisses Modals) ---')
  await page.setViewport({ width: 1440, height: 900 })
  await setAuth(adminUser)
  await page.goto(`${BASE_URL}/admin/applications`, { waitUntil: 'domcontentloaded' })
  await new Promise(res => setTimeout(res, 200))
  const def010Admin = await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.includes('View KYC'))
    if (btn) {
      btn.click()
      return { clicked: true, text: btn.innerText.trim() }
    }
    return { clicked: false }
  })
  await new Promise(res => setTimeout(res, 300))
  let modalClosedOnEscape = false
  if (def010Admin.clicked) {
    const modalBefore = await page.evaluate(() => !!document.querySelector('.modal-overlay'))
    await page.keyboard.press('Escape')
    await new Promise(res => setTimeout(res, 300))
    const modalAfter = await page.evaluate(() => !!document.querySelector('.modal-overlay'))
    modalClosedOnEscape = modalBefore && !modalAfter
  }

  await setAuth(sellerUser)
  await page.goto(`${BASE_URL}/seller/products`, { waitUntil: 'domcontentloaded' })
  await new Promise(res => setTimeout(res, 200))
  const def010Seller = await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll('button')).find((b) => b.innerText.includes('Add New Product') || b.innerText.includes('+ Add'))
    if (btn) {
      btn.click()
      return { clicked: true, text: btn.innerText.trim() }
    }
    return { clicked: false }
  })
  await new Promise(res => setTimeout(res, 300))
  let sellerModalClosedOnEscape = false
  if (def010Seller.clicked) {
    const modalBefore = await page.evaluate(() => !!document.querySelector('.modal-backdrop'))
    await page.keyboard.press('Escape')
    await new Promise(res => setTimeout(res, 300))
    const modalAfter = await page.evaluate(() => !!document.querySelector('.modal-backdrop'))
    sellerModalClosedOnEscape = modalBefore && !modalAfter
  }

  results.tests['DEF-010'] = {
    adminBtnClicked: def010Admin,
    adminKYCModalClosedOnEscape: modalClosedOnEscape,
    sellerBtnClicked: def010Seller,
    sellerProductModalClosedOnEscape: sellerModalClosedOnEscape
  }
  console.log('DEF-010 Result:', results.tests['DEF-010'])

  // 12. DEF-011: Standardized Cart terminology
  console.log('\n--- 12. Testing DEF-011 (Standardized Cart Terminology) ---')
  await setAuth(customerUser)
  await page.goto(`${BASE_URL}/customer/products`, { waitUntil: 'domcontentloaded' })
  await new Promise(res => setTimeout(res, 200))
  const def011 = await page.evaluate(() => {
    const cartBtn = document.querySelector('.cart-header-link')
    return {
      text: cartBtn ? cartBtn.innerText.trim() : null,
      ariaLabel: cartBtn ? cartBtn.getAttribute('aria-label') : null,
      isConsistent: cartBtn && cartBtn.innerText.includes('Cart')
    }
  })
  results.tests['DEF-011'] = def011
  console.log('DEF-011 Result:', def011)

  fs.writeFileSync('test-artifacts/product-success-audit/controlled_verification_results.json', JSON.stringify(results, null, 2))
  console.log('\n=== CONTROLLED VERIFICATION COMPLETED SUCCESSFULLY ===')

  await browser.close()
  return results
}

runVerification().catch(console.error)
