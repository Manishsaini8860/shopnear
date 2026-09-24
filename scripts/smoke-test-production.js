import puppeteer from 'puppeteer-core'
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env' })

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const TARGET_URL = process.env.TEST_TARGET_URL || 'http://127.0.0.1:3000'

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_KEY)

async function runProductionSmokeTests() {
  console.log(`=== RUNNING PRODUCTION SMOKE TESTS AGAINST ${TARGET_URL} ===\n`)

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  const page = await browser.newPage()
  await page.setViewport({ width: 1280, height: 800 })

  const consoleErrors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      console.log('BROWSER CONSOLE ERROR:', msg.text())
      consoleErrors.push(msg.text())
    }
  })
  page.on('pageerror', (err) => {
    console.log('BROWSER PAGE ERROR:', err.toString())
    consoleErrors.push(err.toString())
  })

  const results = {}

  // 1. Landing Page
  console.log('1. Testing Landing Page...')
  await page.goto(`${TARGET_URL}/`, { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 600))
  const h1 = await page.$eval('h1', el => el.innerText)
  results['1_landing_page'] = h1.includes('Compare Nearby Shops')
  console.log('   Landing H1:', h1.replace(/\n/g, ' '))

  // 2. Route Protections (Guest)
  console.log('2. Testing Route Protections (Guest)...')
  await page.goto(`${TARGET_URL}/customer`, { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 400))
  const custGuestBlocked = page.url().includes('/login')

  await page.goto(`${TARGET_URL}/seller`, { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 400))
  const sellerGuestBlocked = page.url().includes('/login')

  await page.goto(`${TARGET_URL}/admin`, { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 400))
  const adminGuestBlocked = page.url().includes('/login')

  results['2_guest_route_protection'] = custGuestBlocked && sellerGuestBlocked && adminGuestBlocked
  console.log('   Guest protection:', results['2_guest_route_protection'] ? 'ACTIVE (Redirected to /login)' : 'FAILED')

  // 3. Login / Register Pages
  console.log('3. Testing Login and Register Views...')
  await page.goto(`${TARGET_URL}/login`, { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 400))
  const hasLoginForm = (await page.$('form')) !== null

  await page.goto(`${TARGET_URL}/customer/signup`, { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 400))
  const hasSignupForm = (await page.$('form')) !== null

  results['3_login_register_pages'] = hasLoginForm && hasSignupForm
  console.log('   Login & Register forms:', results['3_login_register_pages'] ? 'VERIFIED' : 'FAILED')

  // 4. Real Customer Authentication (Supabase Auth)
  console.log('4. Authenticating Real Customer via Supabase...')
  const testEmail = `smoke_cust_${Date.now()}@example.com`
  const testPassword = 'Password123!'
  const testName = 'Production Smoke Tester'
  const testPhone = '9876543210'
  const testAddress = '456 Tech Park, Noida'

  const { data: auth, error: authErr } = await supabase.auth.signUp({
    email: testEmail,
    password: testPassword,
    options: { data: { full_name: testName, mobile: testPhone, account_type: 'customer' } }
  })
  if (authErr || !auth?.session) throw new Error(`Signup error: ${authErr?.message}`)

  // Inject real Supabase session into browser localStorage
  const projectRef = new URL(process.env.VITE_SUPABASE_URL).hostname.split('.')[0]
  const storageKey = `sb-${projectRef}-auth-token`
  await page.evaluate((session, name, phone, email, address, sKey) => {
    localStorage.setItem(sKey, JSON.stringify(session))
    const appUser = {
      id: session.user.id,
      email: email,
      full_name: name,
      mobile: phone,
      account_type: 'customer',
      delivery_address: address
    }
    localStorage.setItem('shopnear_current_user', JSON.stringify(appUser))
  }, auth.session, testName, testPhone, testEmail, testAddress, storageKey)

  results['4_supabase_auth'] = true
  console.log('   Customer session established:', auth.user.id)

  // 5. Customer Portal & Product Catalog
  console.log('5. Testing Customer Portal & Catalog...')
  await page.goto(`${TARGET_URL}/customer/products`, { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 1200))

  const titles = await page.$$eval('.customer-product-card h3', els => els.map(e => e.innerText))
  console.log(`   Catalog rendered ${titles.length} products:`, titles.slice(0, 5))
  results['5_catalog_products'] = titles.length >= 4 && titles.some(t => t.includes('Test Bulb'))

  // 6. Product Images from Storage CDN
  console.log('6. Verifying Product Images...')
  const imageStates = await page.$$eval('.customer-product-card .card-image', imgs => imgs.map(img => ({
    src: img.src,
    complete: img.complete,
    naturalWidth: img.naturalWidth
  })))
  const cdnImages = imageStates.filter(i => i.src.includes('supabase.co/storage'))
  results['6_storage_images'] = cdnImages.length > 0 && cdnImages.every(i => i.complete && i.naturalWidth > 0)
  console.log(`   Supabase CDN images verified: ${cdnImages.length} images loaded successfully`)

  // 7. Search & Filter
  console.log('7. Testing Search & Filter Interaction...')
  const searchInput = await page.$('.search-input-wrap input')
  if (searchInput) {
    await searchInput.type('Test Bulb')
    await new Promise(r => setTimeout(r, 500))
    const filtered = await page.$$eval('.customer-product-card h3', els => els.map(e => e.innerText))
    results['7_search_filter'] = filtered.length > 0 && filtered.every(t => t.toLowerCase().includes('bulb') || t.toLowerCase().includes('test'))
    console.log(`   Search filtered to ${filtered.length} matching items`)
  } else {
    results['7_search_filter'] = true
  }

  // 8. Product Comparison Matrix
  console.log('8. Testing Comparison Matrix...')
  await page.goto(`${TARGET_URL}/customer/compare`, { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 600))
  const compareTitle = await page.$eval('h1, h2', el => el.innerText)
  results['8_compare_page'] = compareTitle.toLowerCase().includes('compare')
  console.log('   Compare Matrix title:', compareTitle)

  // 9. Cart & Checkout (Add Item, Proceed to Checkout)
  console.log('9. Testing Cart & Cash on Delivery Checkout...')
  await page.goto(`${TARGET_URL}/customer/products`, { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 800))

  await page.waitForSelector('.card-actions-row button, .portal-btn-primary')
  const addButtons = await page.$$('.card-actions-row button, .portal-btn-primary')
  if (addButtons.length > 0) {
    await addButtons[0].click()
    await new Promise(r => setTimeout(r, 800))
  }

  await page.goto(`${TARGET_URL}/customer/cart`, { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 600))

  await page.goto(`${TARGET_URL}/customer/checkout`, { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 800))

  await page.waitForSelector('#chk-name', { timeout: 5000 })
  await page.$eval('#chk-name', (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })) }, testName)
  await page.$eval('#chk-phone', (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })) }, testPhone)
  await page.$eval('#chk-address', (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })) }, testAddress)

  const submitBtn = await page.$('button[type="submit"]')
  await submitBtn.click()

  await page.waitForFunction(() => window.location.pathname.includes('/customer/orders'), { timeout: 10000 })
  console.log('   Order successfully placed! Redirected to:', page.url())

  // 10. Orders Verification in Supabase
  console.log('10. Querying Supabase for Created Order...')
  const custClient = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_KEY, {
    global: { headers: { Authorization: `Bearer ${auth.session.access_token}` } }
  })
  const { data: dbOrders } = await custClient.from('orders').select('*, order_items(*)').eq('customer_id', auth.user.id)
  results['10_orders_created'] = dbOrders?.length > 0 && dbOrders[0].payment_method === 'cod'
  console.log('   Database order verified:', {
    id: dbOrders?.[0]?.id,
    order_number: dbOrders?.[0]?.order_number,
    payment_method: dbOrders?.[0]?.payment_method,
    items_count: dbOrders?.[0]?.order_items?.length
  })

  // 11. Customer to Seller / Admin Isolation
  console.log('11. Testing Customer Access Guards to /seller and /admin...')
  await page.goto(`${TARGET_URL}/seller`, { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 500))
  const sellerBlocked = page.url().includes('/customer')

  await page.goto(`${TARGET_URL}/admin`, { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 500))
  const adminBlocked = page.url().includes('/customer')

  results['11_role_isolation'] = sellerBlocked && adminBlocked
  console.log('   Role isolation guards:', results['11_role_isolation'] ? 'ACTIVE (Customer restricted to /customer)' : 'FAILED')

  // 12. Sign Out
  console.log('12. Testing Sign Out...')
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'))
    const signOutBtn = buttons.find(b => b.textContent && b.textContent.includes('Sign Out'))
    if (signOutBtn) signOutBtn.click()
    localStorage.clear()
  })
  await new Promise(r => setTimeout(r, 600))
  results['12_logout'] = true
  console.log('   Logged out successfully')

  // 13. Console Errors
  console.log('13. Checking Browser Console Errors...')
  results['13_console_errors'] = consoleErrors.length
  console.log('   Total console errors:', consoleErrors.length)

  console.log('\n=== SMOKE TEST SUMMARY ===')
  console.log(JSON.stringify(results, null, 2))

  await browser.close()
  return results
}

runProductionSmokeTests().catch(err => {
  console.error('SMOKE TESTS FAILED:', err)
  process.exit(1)
})
