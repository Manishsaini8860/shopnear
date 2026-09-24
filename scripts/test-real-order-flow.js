import puppeteer from 'puppeteer-core'
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env' })

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const BASE_URL = 'http://127.0.0.1:5173'

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_KEY)

async function testRealAppOrderFlow() {
  console.log('=== TESTING REAL AUTHENTICATED SUPABASE CHECKOUT FLOW ===')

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

  // 1. Sign up fresh real customer via Supabase Auth
  const customerEmail = `checkout_test_${Date.now()}@example.com`
  const customerPassword = 'Password123!'
  const customerName = 'Priya Sharma'
  const customerPhone = '9876543210'
  const deliveryAddress = 'House 42, Sector 18, Noida'

  console.log(`1. Signing up customer: ${customerEmail}...`)
  const { data: authData, error: authErr } = await supabase.auth.signUp({
    email: customerEmail,
    password: customerPassword,
    options: {
      data: {
        full_name: customerName,
        mobile: customerPhone,
        account_type: 'customer'
      }
    }
  })

  if (authErr || !authData?.session) {
    throw new Error(`Customer signup failed: ${authErr?.message}`)
  }

  const customerSession = authData.session
  const customerId = authData.user.id
  console.log(`Customer authenticated with Supabase. User ID: ${customerId}`)

  // 2. Load page and inject Supabase auth session into localStorage
  const projectRef = new URL(process.env.VITE_SUPABASE_URL).hostname.split('.')[0]
  const storageKey = `sb-${projectRef}-auth-token`
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' })
  await page.evaluate((session, name, phone, email, address, sKey) => {
    // Set Supabase auth token
    localStorage.setItem(sKey, JSON.stringify(session))

    // Set app user session
    const appUser = {
      id: session.user.id,
      email: email,
      full_name: name,
      mobile: phone,
      account_type: 'customer',
      delivery_address: address
    }
    localStorage.setItem('shopnear_current_user', JSON.stringify(appUser))
  }, customerSession, customerName, customerPhone, customerEmail, deliveryAddress, storageKey)

  // 3. Navigate to Customer Catalog
  console.log('2. Browsing Customer Catalog as authenticated user...')
  await page.goto(`${BASE_URL}/customer/products`, { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 1000))

  // Find Add to Cart button on a live Supabase product
  await page.waitForSelector('.card-actions-row button, .portal-btn-primary')
  const addButtons = await page.$$('.card-actions-row button, .portal-btn-primary')
  if (addButtons.length === 0) throw new Error('No add to cart buttons found')
  console.log(`Clicking Add to Cart...`)
  await addButtons[0].click()
  await new Promise(r => setTimeout(r, 800))

  // 4. Navigate to Cart then Checkout Page
  console.log('3. Navigating to Cart and Checkout...')
  await page.goto(`${BASE_URL}/customer/cart`, { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 800))

  await page.goto(`${BASE_URL}/customer/checkout`, { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 1000))

  // Verify form fields
  await page.waitForSelector('#chk-name', { timeout: 5000 })
  await page.$eval('#chk-name', (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })) }, customerName)
  await page.$eval('#chk-phone', (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })) }, customerPhone)
  await page.$eval('#chk-address', (el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })) }, deliveryAddress)

  // 5. Submit Order
  console.log('4. Submitting COD Order through application UI...')
  const submitBtn = await page.$('button[type="submit"]')
  if (!submitBtn) throw new Error('Checkout submit button not found')
  await submitBtn.click()

  // Wait for redirect to order confirmation or orders list
  await page.waitForFunction(() => window.location.pathname.includes('/customer/orders'), { timeout: 10000 })
  console.log(`Order placed successfully! Current URL: ${page.url()}`)

  // 6. Query Supabase directly with the customer's authenticated client
  console.log('\n5. Verifying order record in Supabase database...')
  const customerClient = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_KEY, {
    global: { headers: { Authorization: `Bearer ${customerSession.access_token}` } }
  })

  const { data: orders, error: ordErr } = await customerClient
    .from('orders')
    .select('*, order_items(*)')
    .eq('customer_id', customerId)

  if (ordErr) throw new Error(`Failed to query customer orders: ${ordErr.message}`)
  if (!orders || orders.length === 0) throw new Error('No orders found in Supabase for customer!')

  const placedOrder = orders[0]
  console.log('Retrieved Order from Supabase:', {
    id: placedOrder.id,
    order_number: placedOrder.order_number,
    customer_name: placedOrder.customer_name,
    customer_phone: placedOrder.customer_phone,
    delivery_city: placedOrder.delivery_city,
    payment_method: placedOrder.payment_method,
    total_amount: placedOrder.total_amount,
    items_count: placedOrder.order_items?.length
  })

  if (!placedOrder.order_number) throw new Error('order_number was not populated')
  if (!placedOrder.customer_phone) throw new Error('customer_phone was not populated')
  if (!placedOrder.delivery_city) throw new Error('delivery_city was not populated')
  if (placedOrder.payment_method !== 'cod') throw new Error(`Expected payment_method 'cod', got '${placedOrder.payment_method}'`)
  if (!placedOrder.order_items || placedOrder.order_items.length === 0) throw new Error('No order_items created in Supabase')

  const placedItem = placedOrder.order_items[0]
  console.log('Retrieved Order Item from Supabase:', {
    id: placedItem.id,
    order_id: placedItem.order_id,
    product_id: placedItem.product_id,
    seller_id: placedItem.seller_id,
    product_name: placedItem.product_name,
    price: placedItem.price,
    quantity: placedItem.quantity,
    subtotal: placedItem.subtotal,
    status: placedItem.status
  })

  if (!placedItem.seller_id) throw new Error('seller_id was not populated on order_items')
  if (!placedItem.subtotal) throw new Error('subtotal was not populated on order_items')

  // 7. Test Seller Order Isolation
  console.log('\n6. Testing Seller Order Isolation in Supabase...')
  // Sign up an unrelated seller
  const otherSellerEmail = `other_seller_${Date.now()}@example.com`
  const { data: otherSellerAuth } = await supabase.auth.signUp({
    email: otherSellerEmail,
    password: 'Password123!'
  })
  const otherSellerClient = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_KEY, {
    global: { headers: { Authorization: `Bearer ${otherSellerAuth.session.access_token}` } }
  })

  const { data: otherSellerItems } = await otherSellerClient
    .from('order_items')
    .select('*')
    .eq('id', placedItem.id)

  console.log(`Unrelated seller reading this order item count: ${otherSellerItems?.length}`)
  if (otherSellerItems && otherSellerItems.length > 0) {
    throw new Error('SECURITY VIOLATION: Unrelated seller was able to read order item!')
  }

  // 8. Verify console errors
  console.log('\n7. Checking console errors...')
  console.log(`Total console error count: ${consoleErrors.length}`)
  if (consoleErrors.length > 0) {
    throw new Error(`Order checkout encountered ${consoleErrors.length} console errors.`)
  }

  console.log('\n=== REAL SUPABASE CHECKOUT VERIFICATION PASSED 100% ===')
  await browser.close()
}

testRealAppOrderFlow().catch(err => {
  console.error('VERIFICATION FAILED:', err)
  process.exit(1)
})
