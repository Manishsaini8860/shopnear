import puppeteer from 'puppeteer-core'
import fs from 'fs'
import path from 'path'

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const TARGET_URL = 'http://127.0.0.1:3000'
const OUTPUT_DIR = path.resolve('test-artifacts', 'audit-screenshots')

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true })
}

const viewports = [
  { name: 'desktop_1280', width: 1280, height: 800, isMobile: false },
  { name: 'mobile_375', width: 375, height: 812, isMobile: true },
  { name: 'mobile_412', width: 412, height: 915, isMobile: true }
]

async function verifyPolish() {
  console.log('=== STARTING SHOPNEAR FINAL POLISH VERIFICATION ===\n')

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  const page = await browser.newPage()
  const consoleErrors = []
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text())
    }
  })

  async function setSession(user) {
    if (page.url() === 'about:blank') {
      await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded' })
    }
    await page.evaluate((u) => {
      if (u) {
        localStorage.setItem('shopnear_current_user', JSON.stringify(u))
      } else {
        localStorage.removeItem('shopnear_current_user')
      }
    }, user)
  }

  async function checkOverflow(route, vpName) {
    const overflow = await page.evaluate(() => {
      const docWidth = document.documentElement.clientWidth
      const maxScroll = Math.max(document.body.scrollWidth, document.documentElement.scrollWidth)
      return {
        hasOverflow: maxScroll > docWidth + 2,
        docWidth,
        maxScroll
      }
    })
    console.log(`[${vpName}] ${route} -> Overflow: ${overflow.hasOverflow ? 'FAILED (' + overflow.maxScroll + ' > ' + overflow.docWidth + ')' : 'OK'}`)
    return overflow
  }

  // 1. PUBLIC LANDING: Search Icon verification
  console.log('\n--- 1. VERIFYING PUBLIC LANDING SEARCH ICON ---')
  for (const vp of viewports) {
    await page.setViewport({ width: vp.width, height: vp.height })
    await setSession(null)
    await page.goto(`${TARGET_URL}/`, { waitUntil: 'domcontentloaded' })
    await new Promise(r => setTimeout(r, 400))

    const iconMetrics = await page.evaluate(() => {
      const icon = document.querySelector('.search-bar-inner .search-icon')
      const bar = document.querySelector('.search-bar-inner')
      if (!icon || !bar) return null
      const iRect = icon.getBoundingClientRect()
      const bRect = bar.getBoundingClientRect()
      return {
        iconX: Math.round(iRect.x),
        barX: Math.round(bRect.x),
        isInsideBar: iRect.left >= bRect.left && iRect.right <= bRect.right
      }
    })

    console.log(`[${vp.name}] Search Icon Inside Bar: ${iconMetrics?.isInsideBar} (Icon X: ${iconMetrics?.iconX}, Bar X: ${iconMetrics?.barX})`)
    await checkOverflow('/', vp.name)
    await page.screenshot({ path: path.join(OUTPUT_DIR, `01_public_landing_${vp.name}.png`) })
  }

  // 2. CUSTOMER ORDER DETAIL: Timeline labels verification
  console.log('\n--- 2. VERIFYING CUSTOMER ORDER DETAIL TIMELINE ---')
  const customerUser = {
    id: 'cust-1',
    user_id: 'cust-1',
    email: 'customer@shopnear.local',
    name: 'Priya Verma',
    account_type: 'customer'
  }
  for (const vp of viewports) {
    await page.setViewport({ width: vp.width, height: vp.height })
    await setSession(customerUser)
    await page.goto(`${TARGET_URL}/customer/orders/ord-1001`, { waitUntil: 'domcontentloaded' })
    await new Promise(r => setTimeout(r, 400))

    const timelineMetrics = await page.evaluate(() => {
      const steps = Array.from(document.querySelectorAll('.timeline-step'))
      return steps.map(s => {
        const label = s.querySelector('.step-label')
        const circle = s.querySelector('.step-circle')
        const sRect = s.getBoundingClientRect()
        const lRect = label ? label.getBoundingClientRect() : null
        return {
          text: label?.innerText,
          width: Math.round(sRect.width),
          labelWidth: lRect ? Math.round(lRect.width) : 0
        }
      })
    })

    console.log(`[${vp.name}] Timeline Steps Count: ${timelineMetrics.length}`)
    console.log(`   Steps info:`, timelineMetrics.map(t => `${t.text}(w:${t.width},lw:${t.labelWidth})`).join(' | '))
    await checkOverflow('/customer/orders/ord-1001', vp.name)
    await page.screenshot({ path: path.join(OUTPUT_DIR, `17_customer_order_detail_${vp.name}.png`) })
  }

  // 3. SELLER MOBILE HEADER: Height and overlap verification
  console.log('\n--- 3. VERIFYING SELLER HEADER AND LAYOUT ---')
  const sellerUser = {
    id: 'usr-seller-01',
    email: 'seller@shopnear.local',
    full_name: 'Suresh Sharma',
    account_type: 'seller',
    mobile: '9876543210',
    verification_status: 'approved',
    seller_profile: {
      shop_name: 'Sharma Electronics & Hardware',
      business_category: 'Electronics & Electricals',
      shop_address: 'Shop 14, Main Commercial Complex, Sector 18',
      city: 'Noida',
      verification_status: 'approved',
      is_premium: true
    }
  }
  for (const vp of viewports) {
    await page.setViewport({ width: vp.width, height: vp.height })
    await setSession(sellerUser)
    await page.goto(`${TARGET_URL}/seller`, { waitUntil: 'domcontentloaded' })
    await new Promise(r => setTimeout(r, 400))

    const headerMetrics = await page.evaluate(() => {
      const header = document.querySelector('.seller-header')
      const hRect = header ? header.getBoundingClientRect() : null
      const signOutBtn = header ? header.querySelector('button[title="Sign Out"]') : null
      const sRect = signOutBtn ? signOutBtn.getBoundingClientRect() : null
      const content = document.querySelector('.portal-content-container')
      const cRect = content ? content.getBoundingClientRect() : null

      const overlapsContent = hRect && cRect ? (hRect.bottom > cRect.top + 5) : false
      return {
        headerHeight: hRect ? Math.round(hRect.height) : 0,
        signOutVisible: sRect ? sRect.width > 0 && sRect.height > 0 : false,
        signOutRight: sRect ? Math.round(sRect.right) : 0,
        overlapsContent
      }
    })

    console.log(`[${vp.name}] Seller Header Height: ${headerMetrics.headerHeight}px, SignOut Visible: ${headerMetrics.signOutVisible}, Overlaps Content: ${headerMetrics.overlapsContent}`)
    await checkOverflow('/seller', vp.name)
    await page.screenshot({ path: path.join(OUTPUT_DIR, `20_seller_dashboard_${vp.name}.png`) })
  }

  // 4. ADMIN MOBILE TOPBAR: Right overflow and clipping
  console.log('\n--- 4. VERIFYING ADMIN TOPBAR ---')
  const adminUser = {
    id: 'adm-1',
    user_id: 'adm-1',
    email: 'admin@shopnear.local',
    name: 'System Administrator',
    account_type: 'admin'
  }
  for (const vp of viewports) {
    await page.setViewport({ width: vp.width, height: vp.height })
    await setSession(adminUser)
    await page.goto(`${TARGET_URL}/admin`, { waitUntil: 'domcontentloaded' })
    await new Promise(r => setTimeout(r, 400))

    const adminMetrics = await page.evaluate(() => {
      const header = document.querySelector('.admin-header')
      const signOutBtn = header ? header.querySelector('button[title="Sign Out of Admin Portal"]') : null
      const sRect = signOutBtn ? signOutBtn.getBoundingClientRect() : null
      const lock = header ? header.querySelector('.security-indicator') : null
      const lRect = lock ? lock.getBoundingClientRect() : null
      const docWidth = document.documentElement.clientWidth
      return {
        signOutVisible: sRect ? sRect.width > 0 && sRect.height > 0 : false,
        signOutRight: sRect ? Math.round(sRect.right) : 0,
        signOutFullyInView: sRect ? sRect.right <= docWidth : false,
        lockVisible: lRect ? lRect.width > 0 : false,
        docWidth
      }
    })

    console.log(`[${vp.name}] Admin SignOut Visible: ${adminMetrics.signOutVisible}, In View: ${adminMetrics.signOutFullyInView} (right: ${adminMetrics.signOutRight} <= doc: ${adminMetrics.docWidth})`)
    await checkOverflow('/admin', vp.name)
    await page.screenshot({ path: path.join(OUTPUT_DIR, `29_admin_dashboard_${vp.name}.png`) })
  }

  // 5. CUSTOMER SELLERS DIRECTORY: Button layout & clipping
  console.log('\n--- 5. VERIFYING CUSTOMER SELLERS DIRECTORY BUTTONS ---')
  for (const vp of viewports) {
    await page.setViewport({ width: vp.width, height: vp.height })
    await setSession(customerUser)
    await page.goto(`${TARGET_URL}/customer/sellers`, { waitUntil: 'domcontentloaded' })
    await new Promise(r => setTimeout(r, 400))

    const buttonMetrics = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('.seller-directory-card'))
      return cards.map(c => {
        const catBtn = c.querySelector('.store-catalog-btn')
        const callBtn = c.querySelector('a[href^="tel:"]')
        const waBtn = c.querySelector('a[href*="wa.me"]')
        const cRect = c.getBoundingClientRect()
        const waRect = waBtn ? waBtn.getBoundingClientRect() : null
        const catRect = catBtn ? catBtn.getBoundingClientRect() : null
        return {
          catalogFullWidth: catRect ? Math.round(catRect.width) : 0,
          waVisible: waRect ? waRect.width > 0 : false,
          waRight: waRect ? Math.round(waRect.right) : 0,
          cardRight: Math.round(cRect.right),
          waFullyInside: waRect ? waRect.right <= cRect.right + 2 : false
        }
      })
    })

    const allWaInside = buttonMetrics.every(b => b.waFullyInside)
    console.log(`[${vp.name}] All WhatsApp Buttons Fully Inside Card: ${allWaInside} (Cards audited: ${buttonMetrics.length})`)
    await checkOverflow('/customer/sellers', vp.name)
    await page.screenshot({ path: path.join(OUTPUT_DIR, `12_customer_sellers_${vp.name}.png`) })
  }

  await browser.close()

  console.log('\n=== FINAL POLISH VERIFICATION SUMMARY ===')
  console.log(`Total Console Errors: ${consoleErrors.length}`)
  if (consoleErrors.length > 0) {
    console.log('Errors:', consoleErrors)
  }
}

verifyPolish().catch(err => {
  console.error('VERIFICATION ERROR:', err)
  process.exit(1)
})
