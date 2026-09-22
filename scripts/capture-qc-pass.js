import puppeteer from 'puppeteer-core'
import fs from 'fs'
import path from 'path'

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const TARGET_URL = 'http://127.0.0.1:3000'
const QC_DIR = path.resolve('test-artifacts', 'qc-screenshots')

if (!fs.existsSync(QC_DIR)) {
  fs.mkdirSync(QC_DIR, { recursive: true })
}

const customerUser = {
  id: 'usr-customer-01',
  user_id: 'usr-customer-01',
  email: 'customer@shopnear.local',
  full_name: 'Priya Verma',
  name: 'Priya Verma',
  account_type: 'customer',
  mobile: '9833445566',
  delivery_address: 'Flat 402, Lotus Boulevard, Sector 100, Noida'
}

const sellerUser = {
  id: 'usr-seller-01',
  user_id: 'usr-seller-01',
  email: 'seller@shopnear.local',
  full_name: 'Suresh Sharma',
  name: 'Suresh Sharma',
  account_type: 'seller',
  seller_profile: {
    shop_name: 'Sharma Electronics & Hardware',
    business_category: 'Electronics & Electricals',
    shop_address: 'Shop 14, Main Commercial Complex, Sector 18, Noida',
    city: 'Noida',
    verification_status: 'approved',
    trust_level: 'verified_partner',
    rating: 4.9,
    reviews_count: 28,
    contact_phone: '9876543210'
  }
}

const adminUser = {
  id: 'usr-admin-01',
  user_id: 'usr-admin-01',
  email: 'admin@shopnear.local',
  full_name: 'System Administrator',
  name: 'System Administrator',
  account_type: 'admin'
}

async function runCapture() {
  console.log('=== STARTING FRESH FULL-APPLICATION QC CAPTURE ===\n')

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  const page = await browser.newPage()

  async function setSession(u) {
    if (page.url() === 'about:blank') {
      await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded' })
    }
    await page.evaluate((userObj) => {
      if (userObj) {
        localStorage.setItem('shopnear_current_user', JSON.stringify(userObj))
      } else {
        localStorage.removeItem('shopnear_current_user')
      }
    }, u)
  }

  async function snap(route, name, u = null) {
    await setSession(u)
    // Desktop
    await page.setViewport({ width: 1280, height: 800 })
    await page.goto(`${TARGET_URL}${route}`, { waitUntil: 'domcontentloaded' })
    await new Promise(r => setTimeout(r, 400))
    await page.screenshot({ path: path.join(QC_DIR, `${name}_desktop.png`), fullPage: false })

    // Mobile
    await page.setViewport({ width: 375, height: 812 })
    await page.goto(`${TARGET_URL}${route}`, { waitUntil: 'domcontentloaded' })
    await new Promise(r => setTimeout(r, 400))
    await page.screenshot({ path: path.join(QC_DIR, `${name}_mobile.png`), fullPage: false })

    console.log(`Captured: ${name} (${route})`)
  }

  // 1. PUBLIC
  console.log('--- Public Pages ---')
  await snap('/', 'pub_01_landing')
  await snap('/about', 'pub_02_about')
  await snap('/login', 'pub_03_login')
  await snap('/signup', 'pub_04_signup')
  await snap('/signup/customer', 'pub_05_customer_signup')
  await snap('/seller/apply', 'pub_06_seller_apply')

  // 2. CUSTOMER
  console.log('--- Customer Pages ---')
  await snap('/customer', 'cust_01_dashboard', customerUser)
  await snap('/customer/products', 'cust_02_products', customerUser)
  await snap('/customer/products/prod-01', 'cust_03_product_detail', customerUser)
  await snap('/customer/compare', 'cust_04_compare', customerUser)
  await snap('/customer/sellers', 'cust_05_sellers', customerUser)
  await snap('/customer/sellers/usr-seller-01', 'cust_06_seller_detail', customerUser)
  await snap('/customer/cart', 'cust_07_cart_empty', customerUser)

  // Populate cart
  await page.setViewport({ width: 1280, height: 800 })
  await page.goto(`${TARGET_URL}/customer/products`, { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 400))
  await page.evaluate(() => {
    const btn = document.querySelector('.card-actions-row button, .btn-primary')
    if (btn) btn.click()
  })
  await new Promise(r => setTimeout(r, 400))
  await page.goto(`${TARGET_URL}/customer/cart`, { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 400))
  await page.screenshot({ path: path.join(QC_DIR, `cust_07_cart_populated_desktop.png`) })
  await page.setViewport({ width: 375, height: 812 })
  await page.screenshot({ path: path.join(QC_DIR, `cust_07_cart_populated_mobile.png`) })

  await snap('/customer/checkout', 'cust_08_checkout', customerUser)
  await snap('/customer/orders', 'cust_09_orders', customerUser)
  await snap('/customer/orders/ord-1001', 'cust_10_order_detail', customerUser)
  await snap('/customer/wishlist', 'cust_11_wishlist', customerUser)
  await snap('/customer/profile', 'cust_12_profile', customerUser)

  // 3. SELLER
  console.log('--- Seller Pages ---')
  await snap('/seller', 'sel_01_dashboard', sellerUser)
  await snap('/seller/products', 'sel_02_products', sellerUser)
  await snap('/seller/orders', 'sel_03_orders', sellerUser)
  await snap('/seller/reviews', 'sel_04_reviews', sellerUser)
  await snap('/seller/premium', 'sel_05_premium', sellerUser)
  await snap('/seller/profile', 'sel_06_profile', sellerUser)
  await snap('/seller/settings', 'sel_07_settings', sellerUser)

  // 4. ADMIN
  console.log('--- Admin Pages ---')
  await snap('/admin', 'adm_01_dashboard', adminUser)
  await snap('/admin/applications', 'adm_02_applications', adminUser)
  await snap('/admin/products', 'adm_03_products', adminUser)
  await snap('/admin/sellers', 'adm_04_sellers', adminUser)
  await snap('/admin/customers', 'adm_05_customers', adminUser)
  await snap('/admin/promotions', 'adm_06_promotions', adminUser)
  await snap('/admin/reports', 'adm_07_reports', adminUser)
  await snap('/admin/audit', 'adm_08_audit', adminUser)

  await browser.close()
  console.log('\n=== QC CAPTURE COMPLETE ===')
}

runCapture().catch(e => {
  console.error(e)
  process.exit(1)
})

