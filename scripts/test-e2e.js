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
const SCREENSHOTS_DIR = path.resolve('test-artifacts', 'screenshots')

if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true })
}

const consoleErrors = []

async function safeGoto(page, url, delay = 500) {
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded' })
  } catch (err) {
    if (err.message && (err.message.includes('detached') || err.message.includes('disposed'))) {
      // transient redirect detachment in React Router
    } else {
      throw err
    }
  }
  await new Promise((r) => setTimeout(r, delay))
}

async function clickSignOut(page) {
  try {
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button'))
      const signOutBtn = buttons.find((b) => b.textContent && b.textContent.includes('Sign Out'))
      if (signOutBtn) {
        signOutBtn.click()
      }
      localStorage.removeItem('shopnear_current_user')
    })
  } catch {
    // ignore evaluation errors during unloads
  }
  await new Promise((r) => setTimeout(r, 600))
}

async function loginWithChip(page, chipIndex, expectedPath) {
  await safeGoto(page, `${BASE_URL}/login`)
  await page.waitForSelector('.demo-chip', { timeout: 8000 })
  const chips = await page.$$('.demo-chip')
  if (!chips[chipIndex]) throw new Error(`Demo chip index ${chipIndex} not found`)
  await chips[chipIndex].click()
  await new Promise((r) => setTimeout(r, 300))
  await page.click('button[type="submit"]')
  await page.waitForFunction(
    (expected) => window.location.pathname.includes(expected),
    { timeout: 8000 },
    expectedPath
  )
  console.log(`Logged in -> URL: ${page.url()}`)
  if (!page.url().includes(expectedPath)) {
    throw new Error(`Expected URL to include "${expectedPath}", got "${page.url()}"`)
  }
}

async function runTestSuite() {
  console.log('=== STARTING SHOPNEAR FULL ARCHITECTURE E2E TEST SUITE ===')

  if (!CHROME_PATH) {
    throw new Error('Could not find Google Chrome or Chromium executable. Set PUPPETEER_EXECUTABLE_PATH environment variable.')
  }

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  const page = await browser.newPage()
  await page.setViewport({ width: 1280, height: 800 })

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      console.log('BROWSER ERROR:', msg.text())
      consoleErrors.push(msg.text())
    }
  })

  page.on('pageerror', (err) => {
    console.log('PAGE ERROR:', err.toString())
    consoleErrors.push(err.toString())
  })

  try {
    // -------------------------------------------------------------
    // TEST 1: Public Landing Page & Guest Protection
    // -------------------------------------------------------------
    console.log('\n--- 1. Testing Public Landing Page ---')
    await safeGoto(page, `${BASE_URL}/`, 600)

    const landingTitle = await page.$eval('h1', (el) => el.innerText)
    console.log('Landing H1:', landingTitle)
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, '01_public_landing.png') })

    // Verify Guest protection
    console.log('Testing guest route protections...')
    await safeGoto(page, `${BASE_URL}/customer`)
    console.log('Attempted /customer as guest -> redirected to:', page.url())
    if (!page.url().includes('/login')) throw new Error('Guest was not redirected from /customer to /login')

    await safeGoto(page, `${BASE_URL}/seller`)
    console.log('Attempted /seller as guest -> redirected to:', page.url())
    if (!page.url().includes('/login')) throw new Error('Guest was not redirected from /seller to /login')

    await safeGoto(page, `${BASE_URL}/admin`)
    console.log('Attempted /admin as guest -> redirected to:', page.url())
    if (!page.url().includes('/login')) throw new Error('Guest was not redirected from /admin to /login')

    // -------------------------------------------------------------
    // TEST 2: Customer Portal Flow
    // -------------------------------------------------------------
    console.log('\n--- 2. Testing Customer Portal Flow ---')
    await loginWithChip(page, 0, '/customer')

    // Customer Product Catalog
    console.log('Browsing Customer Catalog...')
    await safeGoto(page, `${BASE_URL}/customer/products`)

    // Customer Product Comparison Matrix
    console.log('Testing Side-by-Side Product Comparison Matrix...')
    await safeGoto(page, `${BASE_URL}/customer/compare`)

    // Customer Cart & Checkout
    console.log('Testing Cart and Cash on Delivery Checkout...')
    await safeGoto(page, `${BASE_URL}/customer/products`)
    await page.waitForSelector('.card-actions-row button, .portal-btn-primary, .btn-primary')
    const addBtns = await page.$$('.card-actions-row button, .portal-btn-primary')
    if (addBtns.length > 0) {
      await addBtns[0].click()
      await new Promise((r) => setTimeout(r, 800))
    }

    await safeGoto(page, `${BASE_URL}/customer/cart`)
    await safeGoto(page, `${BASE_URL}/customer/checkout`)

    // Place Order
    const placeOrderBtn = await page.$('button[type="submit"]')
    if (placeOrderBtn) {
      await placeOrderBtn.click()
      await new Promise((r) => setTimeout(r, 1200))
      console.log('Order placed -> URL:', page.url())
    }

    // Customer Orders, Wishlist, Profile
    await safeGoto(page, `${BASE_URL}/customer/orders`)
    await safeGoto(page, `${BASE_URL}/customer/wishlist`)
    await safeGoto(page, `${BASE_URL}/customer/profile`)

    // Verify Customer CANNOT access seller or admin
    console.log('Verifying customer cannot access /seller or /admin...')
    await safeGoto(page, `${BASE_URL}/seller`, 700)
    console.log('Customer tried /seller -> redirected to:', page.url())
    if (!page.url().includes('/customer')) throw new Error('Customer was allowed to access /seller')

    await safeGoto(page, `${BASE_URL}/admin`, 700)
    console.log('Customer tried /admin -> redirected to:', page.url())
    if (!page.url().includes('/customer')) throw new Error('Customer was allowed to access /admin')

    // Customer Logout
    await clickSignOut(page)
    console.log('Logged out customer successfully.')

    // -------------------------------------------------------------
    // TEST 3: Seller Portal & Verification States
    // -------------------------------------------------------------
    console.log('\n--- 3. Testing Seller Verification & Portal ---')

    // A. Test Pending Seller
    console.log('Testing Pending Seller login...')
    await loginWithChip(page, 2, '/seller/pending')

    // Verify pending seller CANNOT access /seller dashboard
    await safeGoto(page, `${BASE_URL}/seller`, 700)
    console.log('Pending seller tried /seller -> redirected to:', page.url())
    if (!page.url().includes('/seller/pending')) throw new Error('Pending seller was able to access live seller dashboard')

    await clickSignOut(page)

    // B. Test Rejected Seller
    console.log('Testing Rejected Seller login...')
    await loginWithChip(page, 3, '/seller/application-status')
    await clickSignOut(page)

    // C. Test Approved Seller
    console.log('Testing Approved Seller login...')
    await loginWithChip(page, 1, '/seller')

    await safeGoto(page, `${BASE_URL}/seller/products`)
    await safeGoto(page, `${BASE_URL}/seller/orders`)
    await safeGoto(page, `${BASE_URL}/seller/premium`)

    // Verify Seller CANNOT access /admin
    await safeGoto(page, `${BASE_URL}/admin`, 700)
    console.log('Seller tried /admin -> redirected to:', page.url())
    if (!page.url().includes('/seller')) throw new Error('Seller was allowed to access /admin')

    await clickSignOut(page)

    // -------------------------------------------------------------
    // TEST 4: Private Admin Portal Flow
    // -------------------------------------------------------------
    console.log('\n--- 4. Testing Private Admin Portal ---')
    await loginWithChip(page, 4, '/admin')

    await safeGoto(page, `${BASE_URL}/admin/applications`)
    await safeGoto(page, `${BASE_URL}/admin/products`)
    await safeGoto(page, `${BASE_URL}/admin/sellers`)
    await safeGoto(page, `${BASE_URL}/admin/customers`)
    await safeGoto(page, `${BASE_URL}/admin/promotions`)
    await safeGoto(page, `${BASE_URL}/admin/reports`)
    await safeGoto(page, `${BASE_URL}/admin/audit`)

    await clickSignOut(page)

    // -------------------------------------------------------------
    // TEST 5: Mobile Viewport Responsiveness
    // -------------------------------------------------------------
    console.log('\n--- 5. Testing Mobile Viewport Responsiveness ---')
    await page.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true })

    await safeGoto(page, `${BASE_URL}/`)
    await safeGoto(page, `${BASE_URL}/login`)

    console.log('\n=== ALL TEST PHASES COMPLETED SUCCESSFULLY ===')
    console.log('Total console error count:', consoleErrors.length)

    if (consoleErrors.length > 0) {
      throw new Error(`Test suite completed with ${consoleErrors.length} console errors.`)
    }
  } catch (err) {
    console.error('TEST SUITE FAILED:', err)
    throw err
  } finally {
    await browser.close()
  }
}

runTestSuite()
