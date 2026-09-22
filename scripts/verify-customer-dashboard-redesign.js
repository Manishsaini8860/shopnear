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
  { name: 'desktop_1280x800', width: 1280, height: 800, isMobile: false },
  { name: 'desktop_1440x900', width: 1440, height: 900, isMobile: false },
  { name: 'desktop_1920x1080', width: 1920, height: 1080, isMobile: false },
  { name: 'mobile_375x812', width: 375, height: 812, isMobile: true },
  { name: 'mobile_412x915', width: 412, height: 915, isMobile: true }
]

async function verifyDashboard() {
  console.log('=== STARTING CUSTOMER DASHBOARD REDESIGN VERIFICATION ===\n')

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

  const customerUser = {
    id: 'cust-1',
    user_id: 'cust-1',
    email: 'customer@shopnear.local',
    name: 'Priya Verma',
    full_name: 'Priya Verma',
    account_type: 'customer'
  }

  // Load target once to initialize domain storage
  await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded' })
  await page.evaluate((u) => {
    localStorage.setItem('shopnear_current_user', JSON.stringify(u))
  }, customerUser)

  for (const vp of viewports) {
    console.log(`\nTesting viewport: ${vp.name} (${vp.width}x${vp.height})...`)
    await page.setViewport({ width: vp.width, height: vp.height })
    await page.goto(`${TARGET_URL}/customer`, { waitUntil: 'domcontentloaded' })
    await new Promise(r => setTimeout(r, 600))

    // 1. Check layout overflow
    const overflow = await page.evaluate(() => {
      const docWidth = document.documentElement.clientWidth
      const maxScroll = Math.max(document.body.scrollWidth, document.documentElement.scrollWidth)
      return {
        hasOverflow: maxScroll > docWidth + 2,
        docWidth,
        maxScroll
      }
    })
    console.log(`  - Horizontal Overflow: ${overflow.hasOverflow ? 'FAILED (' + overflow.maxScroll + ' > ' + overflow.docWidth + ')' : 'PASSED (0 overflow)'}`)

    // 2. Inspect Header & Nav
    const headerInfo = await page.evaluate(() => {
      const header = document.querySelector('.customer-header')
      const locPill = document.querySelector('.customer-header-location')
      const navLinks = Array.from(document.querySelectorAll('.customer-nav .nav-link'))
      const bag = document.querySelector('.cart-header-link')
      const userBtn = document.querySelector('.user-avatar-btn')
      const signOut = document.querySelector('.user-profile-menu button')
      return {
        headerHeight: header ? Math.round(header.getBoundingClientRect().height) : null,
        locText: locPill ? locPill.textContent.trim() : null,
        navCount: navLinks.length,
        navTitles: navLinks.map(n => n.textContent.trim()),
        hasBag: !!bag,
        userName: userBtn ? userBtn.textContent.trim() : null,
        hasSignOut: !!signOut
      }
    })
    console.log(`  - Header: height=${headerInfo.headerHeight}px, location="${headerInfo.locText}", navCount=${headerInfo.navCount}`)
    console.log(`  - Nav items: [${headerInfo.navTitles.join(', ')}]`)

    // 3. Inspect 2-Column Hero & Snapshot Card
    const heroInfo = await page.evaluate(() => {
      const hero = document.querySelector('.customer-welcome-hero')
      const leftCol = document.querySelector('.welcome-hero-content')
      const snapshot = document.querySelector('.hero-snapshot-card')
      const metrics = Array.from(document.querySelectorAll('.snapshot-metric-item'))
      const primaryCta = document.querySelector('.hero-actions-row .btn-primary')
      const secondaryCta = document.querySelector('.hero-actions-row .btn-outline')

      const heroRect = hero ? hero.getBoundingClientRect() : null
      const leftRect = leftCol ? leftCol.getBoundingClientRect() : null
      const snapRect = snapshot ? snapshot.getBoundingClientRect() : null

      return {
        heroHeight: heroRect ? Math.round(heroRect.height) : null,
        heroWidth: heroRect ? Math.round(heroRect.width) : null,
        isTwoColumn: leftRect && snapRect ? (leftRect.right <= snapRect.left + 50 && leftRect.left < snapRect.left && Math.abs(leftRect.top - snapRect.top) < 100) : false,
        primaryCtaText: primaryCta ? primaryCta.textContent.trim() : null,
        secondaryCtaText: secondaryCta ? secondaryCta.textContent.trim() : null,
        metricsCount: metrics.length,
        metrics: metrics.map(m => ({
          number: m.querySelector('.metric-number')?.textContent.trim(),
          caption: m.querySelector('.metric-caption')?.textContent.trim()
        }))
      }
    })
    console.log(`  - Hero: height=${heroInfo.heroHeight}px, 2-column=${heroInfo.isTwoColumn}, primaryCTA="${heroInfo.primaryCtaText}"`)
    console.log(`  - Live Snapshot Metrics (${heroInfo.metricsCount}): ${JSON.stringify(heroInfo.metrics)}`)

    // 4. Inspect Quick Access Cards
    const quickInfo = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('.quick-access-grid .quick-card'))
      return cards.map(c => ({
        title: c.querySelector('h3')?.textContent.trim(),
        subtext: c.querySelector('p')?.textContent.trim(),
        hasSvg: !!c.querySelector('svg')
      }))
    })
    console.log(`  - Quick Cards (${quickInfo.length}):`)
    quickInfo.forEach(q => console.log(`      * ${q.title} (${q.subtext}) - SVG: ${q.hasSvg}`))

    // 5. Save Screenshot
    const screenshotPath = path.join(OUTPUT_DIR, `customer_dashboard_${vp.name}.png`)
    await page.screenshot({ path: screenshotPath, fullPage: false })
    console.log(`  - Screenshot saved: ${screenshotPath}`)
  }

  await browser.close()
  console.log(`\nConsole Errors (${consoleErrors.length}):`, consoleErrors)
  console.log('\n=== VERIFICATION COMPLETE ===')
}

verifyDashboard().catch(err => {
  console.error('Verification error:', err)
  process.exit(1)
})
