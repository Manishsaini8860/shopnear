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

async function verifySupabaseLive() {
  console.log('=== VERIFYING REAL SUPABASE BROWSER INTEGRATION ===')

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  const page = await browser.newPage()
  await page.setViewport({ width: 1280, height: 800 })

  const supabaseRequests = []
  const supabaseResponses = []

  page.on('request', (req) => {
    const url = req.url()
    if (url.includes('supabase.co')) {
      supabaseRequests.push({ url, method: req.method() })
      console.log(`[SUPABASE REQUEST] ${req.method()} -> ${url}`)
    }
  })

  page.on('response', async (res) => {
    const url = res.url()
    if (url.includes('supabase.co')) {
      const status = res.status()
      supabaseResponses.push({ url, status, statusText: res.statusText() })
      console.log(`[SUPABASE RESPONSE] HTTP ${status} ${res.statusText()} -> ${url}`)
    }
  })

  try {
    // 1. Log in as Customer
    console.log('Logging in as customer...')
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.demo-chip', { timeout: 8000 })
    const chips = await page.$$('.demo-chip')
    await chips[0].click()
    await new Promise((r) => setTimeout(r, 300))
    await page.click('button[type="submit"]')
    await page.waitForFunction(() => window.location.pathname.includes('/customer'))

    // 2. Navigate to Catalog
    console.log('Navigating to Customer Catalog...')
    await page.goto(`${BASE_URL}/customer/products`, { waitUntil: 'domcontentloaded' })
    try {
      await page.waitForFunction(() => document.querySelectorAll('.customer-product-card').length > 5, { timeout: 8000 })
    } catch {
      await new Promise((r) => setTimeout(r, 2000))
    }
    await new Promise((r) => setTimeout(r, 1500)) // Wait for images to finish loading

    // Reload or inspect products
    const productTitles = await page.$$eval('.customer-product-card h3', (els) => els.map((e) => e.innerText.trim()))
    console.log(`Rendered Product Titles (${productTitles.length} items):`, productTitles)

    const hasLiveSupabaseItem = productTitles.some((t) => t.includes('Test Bulb') || t.includes('RLS Test'))
    console.log('Detected live Supabase product on page:', hasLiveSupabaseItem)

    // Inspect image src attributes rendered on the page
    const imageSources = await page.$$eval('.customer-product-card img', (els) => els.map((e) => ({
      src: e.src,
      complete: e.complete,
      naturalWidth: e.naturalWidth,
      naturalHeight: e.naturalHeight
    })))
    console.log('Rendered Card Images:', JSON.stringify(imageSources.slice(0, 5), null, 2))

    // Check storage responses for 200 status
    const imageResponses = supabaseResponses.filter((r) => r.url.includes('/storage/v1/object/public/product-images/'))
    console.log(`Storage product-images responses captured: ${imageResponses.length}`)
    const allStorageOk = imageResponses.length > 0 && imageResponses.every((r) => r.status === 200)
    console.log('Are all product-images storage requests returning HTTP 200 OK?:', allStorageOk)

    // Capture screenshot of live catalog
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'live_supabase_catalog.png') })
    console.log('Live catalog screenshot saved to live_supabase_catalog.png')

    console.log(`Total Supabase requests: ${supabaseRequests.length}, total responses: ${supabaseResponses.length}`)
  } catch (err) {
    console.error('Verification failed:', err)
    throw err
  } finally {
    await browser.close()
  }
}

verifySupabaseLive()
