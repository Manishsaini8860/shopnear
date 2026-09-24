import puppeteer from 'puppeteer-core'
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env' })

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const TARGET_URL = 'http://127.0.0.1:3000'

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseKey = process.env.VITE_SUPABASE_KEY

const supabase = createClient(supabaseUrl, supabaseKey)

async function testSupabaseTables() {
  console.log('=== 1. VERIFYING 15 PUBLIC TABLES READ ACCESS VIA SUPABASE CLIENT ===')
  const tables = [
    'admin_audit_logs',
    'cart_items',
    'categories',
    'order_items',
    'orders',
    'premium_plans',
    'product_images',
    'product_reviews',
    'products',
    'profiles',
    'reports',
    'seller_documents',
    'seller_profiles',
    'seller_promotions',
    'wishlist',
  ]

  let allOk = true
  for (const table of tables) {
    const { data, error } = await supabase.from(table).select('*').limit(1)
    if (error) {
      console.log(`❌ Table [${table}]: ERROR - ${error.message} (Code: ${error.code})`)
      allOk = false
    } else {
      console.log(`✅ Table [${table}]: OK (${Array.isArray(data) ? data.length : 0} rows sampled)`)
    }
  }

  // Sample categories
  const { data: cats } = await supabase.from('categories').select('id, name, slug')
  console.log(`\nSample Categories (${cats?.length || 0} found):`)
  cats?.forEach(c => console.log(`   - ${c.name} (id: ${c.id})`))

  // Sample products
  const { data: prods } = await supabase.from('products').select('id, name, category_id, price').limit(5)
  console.log(`\nSample Products (${prods?.length || 0} found):`)
  prods?.forEach(p => console.log(`   - ${p.name} (price: ${p.price}, category_id: ${p.category_id})`))

  return allOk
}

async function testBrowserE2E() {
  console.log('\n=== 2. VERIFYING BROWSER E2E WITH PRODUCTION BUNDLE ===')

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  const page = await browser.newPage()
  await page.setViewport({ width: 1280, height: 800 })

  const consoleErrors = []
  const supabaseCalls = []

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      console.log('   [BROWSER CONSOLE ERROR]:', msg.text())
      consoleErrors.push(msg.text())
    }
  })

  page.on('pageerror', (err) => {
    console.log('   [PAGE ERROR]:', err.toString())
    consoleErrors.push(err.toString())
  })

  page.on('response', (res) => {
    const url = res.url()
    if (url.includes('supabase.co')) {
      supabaseCalls.push({ url, status: res.status() })
      console.log(`   [SUPABASE HTTP ${res.status()}]: ${url.split('?')[0]}`)
    }
  })

  // 1. Landing Page
  console.log('\nTesting Landing Page (/) ...')
  await page.goto(`${TARGET_URL}/`, { waitUntil: 'networkidle0' })
  const landingH1 = await page.$eval('h1', el => el.innerText.trim()).catch(() => '')
  console.log(`   Landing H1: "${landingH1.replace(/\n/g, ' ')}"`)

  // 2. Customer Catalog
  console.log('\nTesting Customer Catalog (/products) ...')
  await page.goto(`${TARGET_URL}/products`, { waitUntil: 'networkidle0' })
  await new Promise(r => setTimeout(r, 1000))
  const productCards = await page.$$('.customer-product-card, [data-testid="product-card"], .product-card')
  console.log(`   Rendered product cards: ${productCards.length}`)

  // 3. Route Protection
  console.log('\nTesting Route Protection ...')
  await page.goto(`${TARGET_URL}/customer`, { waitUntil: 'networkidle0' })
  const isCustRedirected = page.url().includes('/login')
  console.log(`   /customer -> ${page.url()} (Redirected: ${isCustRedirected})`)

  await page.goto(`${TARGET_URL}/seller`, { waitUntil: 'networkidle0' })
  const isSellerRedirected = page.url().includes('/login')
  console.log(`   /seller -> ${page.url()} (Redirected: ${isSellerRedirected})`)

  await page.goto(`${TARGET_URL}/admin`, { waitUntil: 'networkidle0' })
  const isAdminRedirected = page.url().includes('/login')
  console.log(`   /admin -> ${page.url()} (Redirected: ${isAdminRedirected})`)

  // 4. Production Login with Non-existent User (Should attempt Supabase and show error, NOT bypass)
  console.log('\nTesting Production Login attempt for customer@shopnear.local ...')
  await page.goto(`${TARGET_URL}/login`, { waitUntil: 'networkidle0' })
  await page.type('input[type="email"]', 'customer@shopnear.local')
  await page.type('input[type="password"]', 'CustomerPass123!')
  await page.click('button[type="submit"]')

  // Wait for login response
  await new Promise(r => setTimeout(r, 2000))

  const currentUrl = page.url()
  const errorAlert = await page.$eval('.alert-error, .portal-alert-error, .login-error, [role="alert"]', el => el.innerText.trim()).catch(() => null)
  console.log(`   After submit URL: ${currentUrl}`)
  console.log(`   Error message displayed: "${errorAlert}"`)
  console.log(`   Protected from mock login bypass: ${currentUrl.includes('/login') ? 'YES (STRICT REAL AUTH)' : 'NO'}`)

  await browser.close()

  console.log('\n=== VERIFICATION SUMMARY ===')
  console.log(`Console Errors: ${consoleErrors.length}`)
  console.log(`Supabase Calls Tracked: ${supabaseCalls.length}`)
  console.log(`All routes protected: ${isCustRedirected && isSellerRedirected && isAdminRedirected}`)
}

async function main() {
  const dbOk = await testSupabaseTables()
  await testBrowserE2E()
}

main().catch(err => console.error('Verification failed:', err))
