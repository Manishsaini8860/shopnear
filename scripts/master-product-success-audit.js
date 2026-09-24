import puppeteer from 'puppeteer-core'
import fs from 'fs'
import path from 'path'

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const BASE_URL = 'http://127.0.0.1:3000'
const AUDIT_DIR = path.resolve('test-artifacts', 'product-success-audit')

if (!fs.existsSync(AUDIT_DIR)) {
  fs.mkdirSync(AUDIT_DIR, { recursive: true })
}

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
  full_name: 'System Administrator',
  account_type: 'admin',
  mobile: '9800000000'
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function runAudit() {
  console.log('=== STARTING MASTER PRODUCT SUCCESS AUDIT ===\n')

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  const auditLog = []
  const page = await browser.newPage()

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

  // Collect page errors and console warnings
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      auditLog.push({ type: 'CONSOLE_ERROR', text: msg.text(), url: page.url() })
    }
  })

  page.on('pageerror', (err) => {
    auditLog.push({ type: 'PAGE_CRASH', text: err.message, url: page.url() })
  })

  const viewportsToTest = [
    { name: 'desktop_1920', width: 1920, height: 1080 },
    { name: 'desktop_1440', width: 1440, height: 900 },
    { name: 'desktop_1280', width: 1280, height: 800 },
    { name: 'tablet_landscape_1024', width: 1024, height: 768 },
    { name: 'tablet_portrait_768', width: 768, height: 1024 },
    { name: 'mobile_412', width: 412, height: 915 },
    { name: 'mobile_375', width: 375, height: 812 }
  ]

  const routeFindings = []

  async function inspectRoute(urlPath, userRole, sessionUser, viewports) {
    console.log(`Auditing: ${urlPath} [${userRole}]`)
    await setSession(sessionUser)

    for (const vp of viewports) {
      await page.setViewport({ width: vp.width, height: vp.height })
      try {
        await page.goto(`${BASE_URL}${urlPath}`, { waitUntil: 'networkidle0', timeout: 15000 })
      } catch (e) {
        console.warn(`Timeout/Warning loading ${urlPath} at ${vp.name}: ${e.message}`)
      }

      await sleep(200)

      // Evaluate page ergonomics, metrics and UX
      const analysis = await page.evaluate((vpName, vpW, vpH) => {
        const body = document.body
        const docEl = document.documentElement
        const scrollWidth = Math.max(body.scrollWidth, docEl.scrollWidth)
        const clientWidth = docEl.clientWidth
        const hasHorizontalOverflow = scrollWidth > clientWidth + 2

        // Breadcrumbs & Navigation analysis
        const breadcrumbEl = document.querySelector('.breadcrumb-bar, .breadcrumb, [aria-label*="breadcrumb"]')
        const backBtn = document.querySelector('a[href^="←"], button[class*="back"], .back-btn, [aria-label*="back" i]')
        const h1 = document.querySelector('h1')
        const h1Text = h1 ? h1.innerText.trim() : null

        // Check primary action visibility
        const primaryBtns = Array.from(document.querySelectorAll('.btn-primary, .portal-btn-primary, button[type="submit"]'))
          .filter((b) => b.offsetParent !== null)
          .map((b) => ({ text: b.innerText.trim(), disabled: b.disabled }))

        // Check empty states
        const emptyState = document.querySelector('.empty-state-card, .empty-state-box, .no-results')
        const emptyStateText = emptyState ? emptyState.innerText.trim() : null

        // Interactive controls
        const brokenLinks = Array.from(document.querySelectorAll('a[href="#"], a[href=""]')).length

        return {
          vpName,
          hasHorizontalOverflow,
          scrollDelta: scrollWidth - clientWidth,
          h1Text,
          hasBreadcrumb: !!breadcrumbEl,
          hasBackNav: !!backBtn || (breadcrumbEl && breadcrumbEl.innerText.includes('←')),
          primaryActions: primaryBtns.slice(0, 3),
          isEmptyState: !!emptyState,
          emptyStateText,
          brokenLinksCount: brokenLinks
        }
      }, vp.name, vp.width, vp.height)

      // Save screenshot for standard desktop and 375 mobile
      if (vp.name === 'desktop_1280' || vp.name === 'mobile_375') {
        const filename = `${urlPath.replace(/\//g, '_') || '_root'}_${vp.name}.png`.replace('__', '_')
        await page.screenshot({ path: path.join(AUDIT_DIR, filename), fullPage: false })
      }

      routeFindings.push({
        route: urlPath,
        role: userRole,
        viewport: vp.name,
        ...analysis
      })
    }
  }

  // 1. PUBLIC ROUTES
  const publicRoutes = ['/', '/about', '/login', '/signup', '/signup/customer', '/seller/apply']
  for (const r of publicRoutes) {
    await inspectRoute(r, 'guest', null, viewportsToTest)
  }

  // 2. CUSTOMER ROUTES
  const customerRoutes = [
    '/customer',
    '/customer/products',
    '/customer/compare',
    '/customer/sellers',
    '/customer/sellers/usr-seller-01',
    '/customer/cart',
    '/customer/checkout',
    '/customer/orders',
    '/customer/wishlist',
    '/customer/profile'
  ]
  for (const r of customerRoutes) {
    await inspectRoute(r, 'customer', customerUser, viewportsToTest)
  }

  // 3. SELLER ROUTES
  const sellerRoutes = [
    '/seller',
    '/seller/products',
    '/seller/orders',
    '/seller/reviews',
    '/seller/premium',
    '/seller/profile',
    '/seller/settings'
  ]
  for (const r of sellerRoutes) {
    await inspectRoute(r, 'seller', sellerUser, viewportsToTest)
  }

  // 4. ADMIN ROUTES
  const adminRoutes = [
    '/admin',
    '/admin/applications',
    '/admin/products',
    '/admin/sellers',
    '/admin/customers',
    '/admin/promotions',
    '/admin/reports',
    '/admin/audit'
  ]
  for (const r of adminRoutes) {
    await inspectRoute(r, 'admin', adminUser, viewportsToTest)
  }

  // Save audit findings report
  fs.writeFileSync(
    path.join(AUDIT_DIR, 'audit_findings.json'),
    JSON.stringify({ routeFindings, auditLog }, null, 2)
  )

  console.log(`\nAudit complete! Collected ${routeFindings.length} viewport assessments.`)
  console.log(`Logged ${auditLog.length} browser errors/crashes.`)

  await browser.close()
}

runAudit().catch(console.error)
