import puppeteer from 'puppeteer-core'
import fs from 'fs'
import path from 'path'

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const TARGET_URL = 'http://localhost:3000'
const OUTPUT_DIR = path.resolve('test-artifacts', 'audit-screenshots')

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true })
}

const auditLog = {
  routesChecked: [],
  overflowIssues: [],
  touchTargetIssues: [],
  contrastIssues: [],
  brokenImages: [],
  smallFonts: [],
  formIssues: []
}

async function runAudit() {
  console.log('=== STARTING SHOPNEAR UI/UX PROFESSIONAL AUDIT ===\n')

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900']
  })

  const page = await browser.newPage()

  // Helper to set session in localStorage
  async function setUserSession(userData) {
    if (page.url() === 'about:blank') {
      await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded' })
    }
    await page.evaluate((u) => {
      try {
        if (u) {
          localStorage.setItem('shopnear_current_user', JSON.stringify(u))
        } else {
          localStorage.removeItem('shopnear_current_user')
        }
      } catch (e) {
        console.warn('localStorage error', e)
      }
    }, userData)
  }

  // Automated DOM quality scanner
  async function auditCurrentView(route, viewName, isMobile = false) {
    console.log(`Auditing: ${route} [${viewName}]...`)
    
    // Check horizontal overflow
    const overflow = await page.evaluate(() => {
      const docWidth = document.documentElement.clientWidth
      const bodyScroll = document.body.scrollWidth
      const docScroll = document.documentElement.scrollWidth
      const maxScroll = Math.max(bodyScroll, docScroll)
      const hasOverflow = maxScroll > docWidth + 2

      // Find offending elements
      const offenders = []
      if (hasOverflow) {
        const all = document.querySelectorAll('*')
        for (const el of all) {
          const rect = el.getBoundingClientRect()
          if (rect.right > docWidth + 5) {
            offenders.push({
              tag: el.tagName,
              className: el.className,
              id: el.id,
              right: rect.right,
              width: rect.width
            })
            if (offenders.length >= 3) break
          }
        }
      }
      return { hasOverflow, docWidth, maxScroll, offenders }
    })

    if (overflow.hasOverflow) {
      auditLog.overflowIssues.push({ route, viewName, ...overflow })
    }

    // Check images
    const images = await page.evaluate(() => {
      const imgEls = Array.from(document.querySelectorAll('img'))
      return imgEls.map(img => ({
        src: img.src,
        alt: img.alt,
        complete: img.complete,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        displayWidth: img.clientWidth,
        displayHeight: img.clientHeight
      }))
    })

    const broken = images.filter(i => !i.complete || i.naturalWidth === 0)
    if (broken.length > 0) {
      auditLog.brokenImages.push({ route, viewName, broken })
    }

    // Check mobile touch targets if mobile
    if (isMobile) {
      const smallTargets = await page.evaluate(() => {
        const interactives = Array.from(document.querySelectorAll('button, a, input, select'))
        const issues = []
        for (const el of interactives) {
          const rect = el.getBoundingClientRect()
          // Ignore hidden or zero size
          if (rect.width > 0 && rect.height > 0 && (rect.width < 32 || rect.height < 32)) {
            issues.push({
              text: el.innerText?.slice(0, 20) || el.getAttribute('aria-label') || el.name || 'unnamed',
              tag: el.tagName,
              width: Math.round(rect.width),
              height: Math.round(rect.height),
              className: el.className
            })
          }
        }
        return issues
      })
      if (smallTargets.length > 0) {
        auditLog.touchTargetIssues.push({ route, viewName, smallTargets: smallTargets.slice(0, 5) })
      }
    }

    // Check font sizes under 12px
    const smallText = await page.evaluate(() => {
      const all = Array.from(document.querySelectorAll('p, span, a, label, small, div, h1, h2, h3, h4'))
      const tiny = []
      for (const el of all) {
        if (el.children.length === 0 && el.innerText && el.innerText.trim().length > 0) {
          const size = parseFloat(window.getComputedStyle(el).fontSize)
          if (size < 11.5) {
            tiny.push({ text: el.innerText.trim().slice(0, 30), size: `${size}px`, tag: el.tagName, className: el.className })
            if (tiny.length >= 5) break
          }
        }
      }
      return tiny
    })
    if (smallText.length > 0) {
      auditLog.smallFonts.push({ route, viewName, smallText })
    }

    // Check form inputs missing labels
    const unlabeledInputs = await page.evaluate(() => {
      const inputs = Array.from(document.querySelectorAll('input:not([type="hidden"]), select, textarea'))
      const unlabeled = []
      for (const input of inputs) {
        const id = input.id
        const label = id ? document.querySelector(`label[for="${id}"]`) : null
        const ariaLabel = input.getAttribute('aria-label')
        const ariaLabelledBy = input.getAttribute('aria-labelledby')
        const parentLabel = input.closest('label')
        if (!label && !ariaLabel && !ariaLabelledBy && !parentLabel) {
          unlabeled.push({
            tag: input.tagName,
            type: input.type,
            name: input.name,
            placeholder: input.placeholder,
            id: input.id
          })
        }
      }
      return unlabeled
    })
    if (unlabeledInputs.length > 0) {
      auditLog.formIssues.push({ route, viewName, unlabeledInputs })
    }

    auditLog.routesChecked.push({ route, viewName })
  }

  // 1. PUBLIC ROUTES (Desktop & Mobile)
  const publicRoutes = [
    { path: '/', name: '01_public_landing' },
    { path: '/about', name: '02_public_about' },
    { path: '/login', name: '03_public_login' },
    { path: '/signup', name: '04_public_signup_choice' },
    { path: '/signup/customer', name: '05_public_customer_signup' },
    { path: '/seller/apply', name: '06_public_seller_apply' },
    { path: '/nonexistent-test-404', name: '07_public_not_found' }
  ]

  for (const r of publicRoutes) {
    // Desktop Viewport
    await page.setViewport({ width: 1280, height: 800 })
    await setUserSession(null)
    await page.goto(`${TARGET_URL}${r.path}`, { waitUntil: 'domcontentloaded' })
    await new Promise(res => setTimeout(res, 400))
    await page.screenshot({ path: path.join(OUTPUT_DIR, `${r.name}_desktop.png`), fullPage: false })
    await auditCurrentView(r.path, `${r.name}_desktop`, false)

    // Mobile Viewport
    await page.setViewport({ width: 375, height: 812 })
    await page.goto(`${TARGET_URL}${r.path}`, { waitUntil: 'domcontentloaded' })
    await new Promise(res => setTimeout(res, 400))
    await page.screenshot({ path: path.join(OUTPUT_DIR, `${r.name}_mobile.png`), fullPage: false })
    await auditCurrentView(r.path, `${r.name}_mobile`, true)
  }

  // 2. CUSTOMER PORTAL
  console.log('\n--- Auditing Customer Portal ---')
  const customerUser = {
    id: 'usr-customer-01',
    email: 'customer@shopnear.local',
    full_name: 'Priya Verma',
    account_type: 'customer',
    mobile: '9833445566',
    delivery_address: 'Flat 402, Lotus Boulevard, Sector 100, Noida'
  }

  const customerRoutes = [
    { path: '/customer', name: '08_customer_dashboard' },
    { path: '/customer/products', name: '09_customer_products' },
    { path: '/customer/products/prod-01', name: '10_customer_product_detail' },
    { path: '/customer/compare', name: '11_customer_compare' },
    { path: '/customer/sellers', name: '12_customer_sellers' },
    { path: '/customer/sellers/usr-seller-01', name: '13_customer_seller_detail' },
    { path: '/customer/cart', name: '14_customer_cart' },
    { path: '/customer/checkout', name: '15_customer_checkout' },
    { path: '/customer/orders', name: '16_customer_orders' },
    { path: '/customer/orders/ord-1001', name: '17_customer_order_detail' },
    { path: '/customer/wishlist', name: '18_customer_wishlist' },
    { path: '/customer/profile', name: '19_customer_profile' }
  ]

  for (const r of customerRoutes) {
    // Desktop
    await page.setViewport({ width: 1280, height: 800 })
    await setUserSession(customerUser)
    await page.goto(`${TARGET_URL}${r.path}`, { waitUntil: 'domcontentloaded' })
    await new Promise(res => setTimeout(res, 400))
    await page.screenshot({ path: path.join(OUTPUT_DIR, `${r.name}_desktop.png`), fullPage: false })
    await auditCurrentView(r.path, `${r.name}_desktop`, false)

    // Mobile
    await page.setViewport({ width: 375, height: 812 })
    await page.goto(`${TARGET_URL}${r.path}`, { waitUntil: 'domcontentloaded' })
    await new Promise(res => setTimeout(res, 400))
    await page.screenshot({ path: path.join(OUTPUT_DIR, `${r.name}_mobile.png`), fullPage: false })
    await auditCurrentView(r.path, `${r.name}_mobile`, true)
  }

  // 3. SELLER PORTAL (Approved Seller)
  console.log('\n--- Auditing Seller Portal ---')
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
      latitude: 28.5708,
      longitude: 77.3261,
      is_premium: true,
      premium_badge: 'Featured Local Store'
    }
  }

  const sellerRoutes = [
    { path: '/seller', name: '20_seller_dashboard' },
    { path: '/seller/products', name: '21_seller_products' },
    { path: '/seller/orders', name: '22_seller_orders' },
    { path: '/seller/reviews', name: '23_seller_reviews' },
    { path: '/seller/premium', name: '24_seller_premium' },
    { path: '/seller/profile', name: '25_seller_profile' },
    { path: '/seller/settings', name: '26_seller_settings' }
  ]

  for (const r of sellerRoutes) {
    // Desktop
    await page.setViewport({ width: 1280, height: 800 })
    await setUserSession(sellerUser)
    await page.goto(`${TARGET_URL}${r.path}`, { waitUntil: 'domcontentloaded' })
    await new Promise(res => setTimeout(res, 400))
    await page.screenshot({ path: path.join(OUTPUT_DIR, `${r.name}_desktop.png`), fullPage: false })
    await auditCurrentView(r.path, `${r.name}_desktop`, false)

    // Mobile
    await page.setViewport({ width: 375, height: 812 })
    await page.goto(`${TARGET_URL}${r.path}`, { waitUntil: 'domcontentloaded' })
    await new Promise(res => setTimeout(res, 400))
    await page.screenshot({ path: path.join(OUTPUT_DIR, `${r.name}_mobile.png`), fullPage: false })
    await auditCurrentView(r.path, `${r.name}_mobile`, true)
  }

  // 4. SELLER PENDING & REJECTED STATUS PAGES
  console.log('\n--- Auditing Pending & Rejected Seller Views ---')
  const pendingSeller = {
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
      verification_status: 'pending',
      trust_level: 'basic'
    }
  }

  await page.setViewport({ width: 1280, height: 800 })
  await setUserSession(pendingSeller)
  await page.goto(`${TARGET_URL}/seller/pending`, { waitUntil: 'domcontentloaded' })
  await new Promise(res => setTimeout(res, 400))
  await page.screenshot({ path: path.join(OUTPUT_DIR, '27_seller_pending_desktop.png'), fullPage: false })
  await auditCurrentView('/seller/pending', '27_seller_pending_desktop', false)

  await page.setViewport({ width: 375, height: 812 })
  await page.goto(`${TARGET_URL}/seller/pending`, { waitUntil: 'domcontentloaded' })
  await new Promise(res => setTimeout(res, 400))
  await page.screenshot({ path: path.join(OUTPUT_DIR, '27_seller_pending_mobile.png'), fullPage: false })
  await auditCurrentView('/seller/pending', '27_seller_pending_mobile', true)

  const rejectedSeller = {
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
      verification_status: 'rejected',
      rejection_reason: 'The submitted municipal trade license has expired. Please upload an active renewal certificate.',
      trust_level: 'basic'
    }
  }

  await page.setViewport({ width: 1280, height: 800 })
  await setUserSession(rejectedSeller)
  await page.goto(`${TARGET_URL}/seller/application-status`, { waitUntil: 'domcontentloaded' })
  await new Promise(res => setTimeout(res, 400))
  await page.screenshot({ path: path.join(OUTPUT_DIR, '28_seller_rejected_desktop.png'), fullPage: false })
  await auditCurrentView('/seller/application-status', '28_seller_rejected_desktop', false)

  // 5. ADMIN PORTAL
  console.log('\n--- Auditing Admin Portal ---')
  const adminUser = {
    id: 'usr-admin-01',
    email: 'admin@shopnear.local',
    full_name: 'System Administrator',
    account_type: 'admin',
    mobile: '9800000000'
  }

  const adminRoutes = [
    { path: '/admin', name: '29_admin_dashboard' },
    { path: '/admin/applications', name: '30_admin_applications' },
    { path: '/admin/products', name: '31_admin_products' },
    { path: '/admin/sellers', name: '32_admin_sellers' },
    { path: '/admin/customers', name: '33_admin_customers' },
    { path: '/admin/promotions', name: '34_admin_promotions' },
    { path: '/admin/reports', name: '35_admin_reports' },
    { path: '/admin/audit', name: '36_admin_audit' }
  ]

  for (const r of adminRoutes) {
    // Desktop
    await page.setViewport({ width: 1280, height: 800 })
    await setUserSession(adminUser)
    await page.goto(`${TARGET_URL}${r.path}`, { waitUntil: 'domcontentloaded' })
    await new Promise(res => setTimeout(res, 400))
    await page.screenshot({ path: path.join(OUTPUT_DIR, `${r.name}_desktop.png`), fullPage: false })
    await auditCurrentView(r.path, `${r.name}_desktop`, false)

    // Mobile
    await page.setViewport({ width: 375, height: 812 })
    await page.goto(`${TARGET_URL}${r.path}`, { waitUntil: 'domcontentloaded' })
    await new Promise(res => setTimeout(res, 400))
    await page.screenshot({ path: path.join(OUTPUT_DIR, `${r.name}_mobile.png`), fullPage: false })
    await auditCurrentView(r.path, `${r.name}_mobile`, true)
  }

  // Save audit log to file
  fs.writeFileSync(
    path.resolve('test-artifacts', 'audit-report-data.json'),
    JSON.stringify(auditLog, null, 2)
  )

  console.log('\n=== AUDIT COMPLETE ===')
  console.log(`Routes Audited: ${auditLog.routesChecked.length}`)
  console.log(`Overflow Issues: ${auditLog.overflowIssues.length}`)
  console.log(`Touch Target Issues: ${auditLog.touchTargetIssues.length}`)
  console.log(`Small Font Issues: ${auditLog.smallFonts.length}`)
  console.log(`Form Label Issues: ${auditLog.formIssues.length}`)
  console.log(`Broken Images: ${auditLog.brokenImages.length}`)
  console.log(`Screenshots saved to: ${OUTPUT_DIR}`)

  await browser.close()
}

runAudit().catch(err => {
  console.error('Audit run error:', err)
  process.exit(1)
})
