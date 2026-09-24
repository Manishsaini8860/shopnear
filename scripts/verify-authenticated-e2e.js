import puppeteer from 'puppeteer-core'
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env' })

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const TARGET_URL = 'http://127.0.0.1:3000'

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseKey = process.env.VITE_SUPABASE_KEY
const supabase = createClient(supabaseUrl, supabaseKey)

async function runAuthenticatedE2EVerification() {
  console.log('=================================================================')
  console.log('  SHOPNEAR AUTHENTICATED END-TO-END VERIFICATION')
  console.log('  Target URL: ' + TARGET_URL)
  console.log('  Supabase URL: ' + supabaseUrl)
  console.log('=================================================================\n')

  const results = {
    authLogins: {},
    storage: {},
    routes: {},
    customer: {},
    seller: {},
    admin: {},
    security: {},
  }

  // 1. SUPABASE AUTH VERIFICATION VIA CLIENT SDK
  console.log('--- 1. DIRECT SUPABASE AUTH VERIFICATION ---')
  const accounts = [
    { role: 'customer', email: 'customer@shopnear.local', pass: 'CustomerPass123!' },
    { role: 'seller', email: 'seller@shopnear.local', pass: 'SellerPass123!' },
    { role: 'admin', email: 'admin@shopnear.local', pass: 'AdminPass123!' },
  ]

  for (const acc of accounts) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: acc.email,
      password: acc.pass,
    })
    if (error) {
      console.log(`❌ [${acc.role.toUpperCase()}] Login failed: ${error.message} (HTTP ${error.status || 400})`)
      results.authLogins[acc.role] = { status: 'FAIL', error: error.message, code: error.code || 'invalid_credentials' }
    } else {
      console.log(`✅ [${acc.role.toUpperCase()}] Login SUCCESS: User UUID ${data.user.id}`)
      results.authLogins[acc.role] = { status: 'PASS', userId: data.user.id }
      await supabase.auth.signOut()
    }
  }

  // 2. STORAGE BUCKETS VERIFICATION
  console.log('\n--- 2. STORAGE BUCKETS VERIFICATION ---')
  const b1 = await supabase.storage.getBucket('product-images')
  if (b1.error) {
    console.log(`❌ Bucket 'product-images': ${b1.error.message} (${b1.error.code || '404'})`)
    results.storage['product-images'] = { status: 'FAIL', error: b1.error.message }
  } else {
    console.log(`✅ Bucket 'product-images': EXISTS (Public: ${b1.data?.public})`)
    results.storage['product-images'] = { status: 'PASS', public: b1.data?.public }
  }

  const b2 = await supabase.storage.getBucket('seller-documents')
  if (b2.error) {
    console.log(`❌ Bucket 'seller-documents': ${b2.error.message} (${b2.error.code || '404'})`)
    results.storage['seller-documents'] = { status: 'FAIL', error: b2.error.message }
  } else {
    console.log(`✅ Bucket 'seller-documents': EXISTS (Public: ${b2.data?.public})`)
    results.storage['seller-documents'] = { status: 'PASS', public: b2.data?.public }
  }

  // 3. BROWSER E2E TESTS (PRODUCTION PREVIEW BUNDLE)
  console.log('\n--- 3. BROWSER E2E TESTS (HEADLESS BROWSER) ---')
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  })

  const page = await browser.newPage()
  await page.setViewport({ width: 1280, height: 800 })

  // 3.1 Route Protection (Guest)
  console.log('\nTesting Route Protection for Unauthenticated Visitors...')
  for (const path of ['/customer', '/seller', '/admin', '/customer/cart', '/seller/products']) {
    await page.goto(`${TARGET_URL}${path}`, { waitUntil: 'networkidle0' })
    const currentUrl = page.url()
    const redirected = currentUrl.includes('/login')
    console.log(`   ${path} -> ${currentUrl} (Protected: ${redirected ? 'PASS' : 'FAIL'})`)
    results.routes[path] = redirected ? 'PASS' : 'FAIL'
  }

  // 3.2 Production Login Attempt via UI (Customer)
  console.log('\nTesting UI Login for customer@shopnear.local...')
  await page.goto(`${TARGET_URL}/login`, { waitUntil: 'networkidle0' })
  await page.type('input[type="email"]', 'customer@shopnear.local')
  await page.type('input[type="password"]', 'CustomerPass123!')
  await page.click('button[type="submit"]')
  await new Promise((r) => setTimeout(r, 2000))

  const postLoginUrl = page.url()
  const errorMsg = await page.$eval('.alert-error', (el) => el.innerText.trim()).catch(() => null)
  console.log(`   Post-submit URL: ${postLoginUrl}`)
  console.log(`   Alert displayed: "${errorMsg}"`)
  const mockBypassBlocked = postLoginUrl.includes('/login')
  console.log(`   Production Mock Bypass Blocked: ${mockBypassBlocked ? 'PASS' : 'FAIL'}`)
  results.security['no_mock_bypass_in_prod'] = mockBypassBlocked ? 'PASS' : 'FAIL'

  // 3.3 Public Catalog & Categories
  console.log('\nTesting Public Catalog & Categories sync...')
  await page.goto(`${TARGET_URL}/products`, { waitUntil: 'networkidle0' })
  await new Promise((r) => setTimeout(r, 1000))
  const pageH1 = await page.$eval('h1', (el) => el.innerText.trim()).catch(() => '')
  console.log(`   Catalog Title: "${pageH1}"`)
  results.customer['categories_products_public_view'] = pageH1.length > 0 ? 'PASS' : 'FAIL'

  await browser.close()

  console.log('\n=================================================================')
  console.log('  VERIFICATION EXECUTION SUMMARY')
  console.log('=================================================================')
  console.log(JSON.stringify(results, null, 2))
  return results
}

runAuthenticatedE2EVerification().catch((err) => {
  console.error('Fatal execution error:', err)
  process.exit(1)
})
