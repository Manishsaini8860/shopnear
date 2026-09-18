import puppeteer from 'puppeteer-core'
import fs from 'fs'
import path from 'path'

function findChromePath() {
  if (process.env.PUPPETEER_EXECUTABLE_PATH && fs.existsSync(process.env.PUPPETEER_EXECUTABLE_PATH)) {
    return process.env.PUPPETEER_EXECUTABLE_PATH
  }
  const candidatePaths = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  ]
  for (const p of candidatePaths) {
    if (fs.existsSync(p)) return p
  }
  return null
}

const CHROME_PATH = findChromePath()
const BASE_URL = process.env.TEST_BASE_URL || 'http://127.0.0.1:5173'
const OUTPUT_DIR = 'C:\\Users\\Dell\\.gemini\\antigravity\\brain\\0ef69dfb-e265-48f7-a251-7932cde8bd6a\\screenshots'

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true })
}

async function clickSignOut(page) {
  try {
    await page.evaluate(() => {
      localStorage.removeItem('shopnear_current_user')
      const buttons = Array.from(document.querySelectorAll('button'))
      const signOutBtn = buttons.find((b) => b.textContent && b.textContent.includes('Sign Out'))
      if (signOutBtn) {
        signOutBtn.click()
      }
    })
  } catch {
    // ignore evaluation errors
  }
  await new Promise((r) => setTimeout(r, 600))
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle0' })
}

async function loginWithChip(page, chipIndex, expectedPath) {
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle0' })
  await page.waitForSelector('.demo-chip', { timeout: 8000 })
  const chips = await page.$$('.demo-chip')
  if (!chips[chipIndex]) throw new Error(`Demo chip index ${chipIndex} not found`)
  await chips[chipIndex].click()
  await new Promise((r) => setTimeout(r, 400))
  await page.click('button[type="submit"]')
  await page.waitForFunction(
    (expected) => window.location.pathname.startsWith(expected),
    { timeout: 8000 },
    expectedPath
  )
  console.log(`Successfully logged in -> URL: ${page.url()}`)
}

async function capture() {
  console.log('Capturing full suite screenshots to:', OUTPUT_DIR)
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  const page = await browser.newPage()

  // 1. Desktop 1440x900
  await page.setViewport({ width: 1440, height: 900 })

  console.log('1. Public Landing Desktop')
  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle0' })
  await page.screenshot({ path: path.join(OUTPUT_DIR, '01_landing_desktop.png') })
  await page.screenshot({ path: path.join(OUTPUT_DIR, '01_landing_desktop_full.png'), fullPage: true })

  console.log('2. Login page')
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle0' })
  await page.screenshot({ path: path.join(OUTPUT_DIR, '02_login_desktop.png') })

  console.log('3. Customer flow')
  await loginWithChip(page, 0, '/customer')
  await page.screenshot({ path: path.join(OUTPUT_DIR, '03_customer_dashboard.png') })

  await page.goto(`${BASE_URL}/customer/products`, { waitUntil: 'networkidle0' })
  await page.screenshot({ path: path.join(OUTPUT_DIR, '04_customer_catalog.png') })

  // Add product to cart so Cart & Checkout are populated
  const addButtons = await page.$$('.card-actions-row button, .portal-btn-primary')
  if (addButtons.length > 0) {
    await addButtons[0].click()
    await new Promise((r) => setTimeout(r, 500))
  }

  await page.goto(`${BASE_URL}/customer/products/prod-01`, { waitUntil: 'networkidle0' })
  await page.screenshot({ path: path.join(OUTPUT_DIR, '05_customer_product_detail.png') })

  await page.goto(`${BASE_URL}/customer/compare`, { waitUntil: 'networkidle0' })
  await page.screenshot({ path: path.join(OUTPUT_DIR, '06_customer_compare.png') })

  await page.goto(`${BASE_URL}/customer/cart`, { waitUntil: 'networkidle0' })
  await page.screenshot({ path: path.join(OUTPUT_DIR, '07_customer_cart.png') })

  await page.goto(`${BASE_URL}/customer/checkout`, { waitUntil: 'networkidle0' })
  await page.screenshot({ path: path.join(OUTPUT_DIR, '08_customer_checkout.png') })

  await page.goto(`${BASE_URL}/customer/orders`, { waitUntil: 'networkidle0' })
  await page.screenshot({ path: path.join(OUTPUT_DIR, '09_customer_orders.png') })

  await page.goto(`${BASE_URL}/customer/sellers`, { waitUntil: 'networkidle0' })
  await page.screenshot({ path: path.join(OUTPUT_DIR, '10_customer_sellers.png') })

  await clickSignOut(page)

  console.log('4. Seller flow (Approved)')
  await loginWithChip(page, 1, '/seller')
  await new Promise((r) => setTimeout(r, 600))
  await page.screenshot({ path: path.join(OUTPUT_DIR, '11_seller_dashboard.png') })

  await page.goto(`${BASE_URL}/seller/products`, { waitUntil: 'networkidle0' })
  await page.screenshot({ path: path.join(OUTPUT_DIR, '12_seller_products.png') })

  await page.goto(`${BASE_URL}/seller/orders`, { waitUntil: 'networkidle0' })
  await page.screenshot({ path: path.join(OUTPUT_DIR, '13_seller_orders.png') })

  await page.goto(`${BASE_URL}/seller/premium`, { waitUntil: 'networkidle0' })
  await page.screenshot({ path: path.join(OUTPUT_DIR, '14_seller_premium.png') })

  await clickSignOut(page)

  console.log('5. Seller flow (Pending & Rejected)')
  await loginWithChip(page, 2, '/seller/pending')
  await new Promise((r) => setTimeout(r, 600))
  await page.screenshot({ path: path.join(OUTPUT_DIR, '15_seller_pending.png') })
  await clickSignOut(page)

  await loginWithChip(page, 3, '/seller/application-status')
  await new Promise((r) => setTimeout(r, 600))
  await page.screenshot({ path: path.join(OUTPUT_DIR, '16_seller_rejected.png') })
  await clickSignOut(page)

  console.log('6. Admin flow')
  await loginWithChip(page, 4, '/admin')
  await new Promise((r) => setTimeout(r, 600))
  await page.screenshot({ path: path.join(OUTPUT_DIR, '17_admin_dashboard.png') })

  await page.goto(`${BASE_URL}/admin/applications`, { waitUntil: 'networkidle0' })
  await page.screenshot({ path: path.join(OUTPUT_DIR, '18_admin_applications.png') })

  await page.goto(`${BASE_URL}/admin/products`, { waitUntil: 'networkidle0' })
  await page.screenshot({ path: path.join(OUTPUT_DIR, '19_admin_products.png') })

  await page.goto(`${BASE_URL}/admin/audit`, { waitUntil: 'networkidle0' })
  await page.screenshot({ path: path.join(OUTPUT_DIR, '20_admin_audit.png') })

  await clickSignOut(page)

  console.log('7. Mobile 375x812 Viewports')
  await page.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true })

  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle0' })
  await page.screenshot({ path: path.join(OUTPUT_DIR, '21_mobile_landing.png') })

  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle0' })
  await page.screenshot({ path: path.join(OUTPUT_DIR, '22_mobile_login.png') })

  await loginWithChip(page, 0, '/customer')
  await page.goto(`${BASE_URL}/customer/products`, { waitUntil: 'networkidle0' })
  await page.screenshot({ path: path.join(OUTPUT_DIR, '23_mobile_catalog.png') })

  await page.goto(`${BASE_URL}/customer/compare`, { waitUntil: 'networkidle0' })
  await page.screenshot({ path: path.join(OUTPUT_DIR, '24_mobile_compare.png') })

  await browser.close()
  console.log('All 24 screenshots captured successfully!')
}

capture().catch((err) => {
  console.error('Error capturing screenshots:', err)
  process.exit(1)
})
