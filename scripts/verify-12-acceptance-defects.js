import puppeteer from 'puppeteer-core'
import fs from 'fs'
import path from 'path'

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const BASE_URL = 'http://127.0.0.1:3000'
const ARTIFACTS_DIR = 'test-artifacts/acceptance-verification'

if (!fs.existsSync(ARTIFACTS_DIR)) {
  fs.mkdirSync(ARTIFACTS_DIR, { recursive: true })
}

const customerUser = {
  id: 'usr-customer-01',
  email: 'customer@shopnear.local',
  full_name: 'Priya Verma',
  account_type: 'customer',
  mobile: '9833445566',
  delivery_address: 'Flat 402, Lotus Boulevard, Sector 100, Noida'
}

const sellerUser = {
  id: 'usr-seller-01',
  email: 'seller@shopnear.local',
  full_name: 'Suresh Sharma',
  account_type: 'seller',
  mobile: '9876543210',
  seller_profile: {
    shop_name: 'Sharma Electronics & Hardware',
    business_category: 'Electronics & Electricals',
    shop_address: 'Shop 14, Main Commercial Complex, Sector 18',
    city: 'Noida',
    verification_status: 'approved',
    trust_level: 'verified_partner',
    rating: 4.9,
    reviews_count: 28,
    contact_phone: '9876543210',
    whatsapp: '9876543210',
    is_premium: true
  }
}

const pendingSellerUser = {
  id: 'usr-seller-03',
  email: 'pending_seller@shopnear.local',
  full_name: 'Mohan Lal Verma',
  account_type: 'seller',
  mobile: '9899112233',
  seller_profile: {
    shop_name: 'Apex Mobile Care & Gadgets',
    business_category: 'Mobiles & Accessories',
    shop_address: 'B-12, Basement Plaza, Atta Market, Sector 27',
    city: 'Noida',
    verification_status: 'pending',
    applied_at: '2026-09-14T11:20:00Z'
  }
}

const adminUser = {
  id: 'usr-admin-01',
  email: 'admin@shopnear.local',
  full_name: 'System Administrator',
  account_type: 'admin',
  mobile: '9800000000'
}

const VIEWPORTS = [
  { name: 'desktop_1920', width: 1920, height: 1080 },
  { name: 'desktop_1440', width: 1440, height: 900 },
  { name: 'desktop_1280', width: 1280, height: 800 },
  { name: 'tablet_1024', width: 1024, height: 768 },
  { name: 'tablet_768', width: 768, height: 1024 },
  { name: 'narrow_600', width: 600, height: 900 },
  { name: 'mobile_412', width: 412, height: 915 },
  { name: 'mobile_390', width: 390, height: 844 },
  { name: 'mobile_375', width: 375, height: 812 }
]

async function setSession(page, user) {
  await page.evaluate((u) => {
    if (u) {
      localStorage.setItem('shopnear_current_user', JSON.stringify(u))
    } else {
      localStorage.removeItem('shopnear_current_user')
    }
  }, user)
}

async function verifyAll12Defects() {
  console.log('=================================================================')
  console.log('STARTING MASTER ACCEPTANCE VERIFICATION (DEF-ACC-001 - DEF-ACC-012)')
  console.log('=================================================================\n')

  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  const results = []

  function record(id, title, passed, details) {
    results.push({ id, title, passed, details })
    const status = passed ? '✅ PASS' : '❌ FAIL'
    console.log(`${status} [${id}] ${title}: ${details}`)
  }

  const page = await browser.newPage()

  try {
    // Initial visit to establish origin
    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' })

    // -------------------------------------------------------------------------
    // DEF-ACC-001: Customer Profile Grid Mobile Collapse
    // -------------------------------------------------------------------------
    console.log('\n--- Verifying DEF-ACC-001: Customer Profile Grid Collapse ---')
    await page.setViewport({ width: 375, height: 812 })
    await setSession(page, customerUser)
    await page.goto(`${BASE_URL}/customer/profile`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.portal-grid-two-column')

    const profileGridCheck = await page.evaluate(() => {
      const grid = document.querySelector('.portal-grid-two-column')
      if (!grid) return { error: 'portal-grid-two-column not found' }
      const style = window.getComputedStyle(grid)
      const cols = style.gridTemplateColumns.split(' ').filter(Boolean)
      const overflow = document.documentElement.scrollWidth > window.innerWidth
      return { colsCount: cols.length, inlineStyle: grid.getAttribute('style') || '', overflow }
    })
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'def_acc_001_customer_profile_mobile.png') })

    const p001Passed = profileGridCheck.colsCount === 1 && !profileGridCheck.overflow && !profileGridCheck.inlineStyle.includes('2fr 1fr')
    record('DEF-ACC-001', 'Customer Profile Grid Collapses on Mobile', p001Passed,
      `cols=${profileGridCheck.colsCount}, overflow=${profileGridCheck.overflow}, inlineStyle=${profileGridCheck.inlineStyle}`)

    // -------------------------------------------------------------------------
    // DEF-ACC-002: Admin Dashboard Overview Grid Mobile Collapse
    // -------------------------------------------------------------------------
    console.log('\n--- Verifying DEF-ACC-002: Admin Overview Equal Columns Collapse ---')
    await page.setViewport({ width: 390, height: 844 })
    await setSession(page, adminUser)
    await page.goto(`${BASE_URL}/admin`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.portal-grid-two-column.equal-columns')

    const adminGridCheck = await page.evaluate(() => {
      const grid = document.querySelector('.portal-grid-two-column.equal-columns')
      if (!grid) return { error: 'portal-grid-two-column.equal-columns not found' }
      const style = window.getComputedStyle(grid)
      const cols = style.gridTemplateColumns.split(' ').filter(Boolean)
      const overflow = document.documentElement.scrollWidth > window.innerWidth
      return { colsCount: cols.length, overflow }
    })
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'def_acc_002_admin_overview_mobile.png') })

    const p002Passed = adminGridCheck.colsCount === 1 && !adminGridCheck.overflow
    record('DEF-ACC-002', 'Admin Overview Grid Collapses on Mobile', p002Passed,
      `cols=${adminGridCheck.colsCount}, overflow=${adminGridCheck.overflow}`)

    // -------------------------------------------------------------------------
    // DEF-ACC-003: Landing Search Query Forwarding to /customer/products?q=...
    // -------------------------------------------------------------------------
    console.log('\n--- Verifying DEF-ACC-003: Search Query Forwarding ---')
    await page.setViewport({ width: 1280, height: 800 })
    await setSession(page, null) // public guest
    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.hero-search-box input')

    await page.type('.hero-search-box input', 'Smart')
    await page.click('.hero-search-box button[type="submit"]')
    await page.waitForFunction(() => window.location.pathname === '/login' && window.location.search.includes('q=Smart'), { timeout: 5000 })
    const loginUrlWithQ = page.url()

    // Sign in as customer by typing credentials
    await page.waitForSelector('#login-email')
    await page.type('#login-email', 'customer@shopnear.local')
    await page.type('#login-password', 'CustomerPass123!')
    await page.click('.auth-form button[type="submit"]')
    await page.waitForFunction(() => window.location.pathname.includes('/customer/products') && window.location.search.includes('q=Smart'), { timeout: 5000 })
    const customerProductsUrl = page.url()
    await page.waitForSelector('.catalog-filter-bar input')
    const searchVal = await page.evaluate(() => document.querySelector('.catalog-filter-bar input')?.value)
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'def_acc_003_search_forwarding.png') })

    const p003Passed = loginUrlWithQ.includes('q=Smart') && customerProductsUrl.includes('/customer/products?q=Smart') && searchVal === 'Smart'
    record('DEF-ACC-003', 'Search Query Forwarded through Login to Products', p003Passed,
      `loginUrl=${loginUrlWithQ}, finalUrl=${customerProductsUrl}, searchVal=${searchVal}`)

    // -------------------------------------------------------------------------
    // DEF-ACC-004: Landing Category Chip Deep-Linking
    // -------------------------------------------------------------------------
    console.log('\n--- Verifying DEF-ACC-004: Category Chip Deep-Linking ---')
    await setSession(page, null)
    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.hero-category-chips a')

    const chipHref = await page.evaluate(() => {
      const chip = Array.from(document.querySelectorAll('.hero-category-chips a')).find(a => a.textContent.includes('Groceries'))
      return chip ? chip.getAttribute('href') : null
    })

    await page.evaluate(() => {
      const chip = Array.from(document.querySelectorAll('.hero-category-chips a')).find(a => a.textContent.includes('Groceries'))
      if (chip) chip.click()
    })
    await page.waitForFunction(() => window.location.pathname === '/login' && window.location.search.includes('category=Groceries'), { timeout: 5000 })
    const loginUrlWithCat = page.url()

    // Sign in as customer
    await page.waitForSelector('#login-email')
    await page.type('#login-email', 'customer@shopnear.local')
    await page.type('#login-password', 'CustomerPass123!')
    await page.click('.auth-form button[type="submit"]')
    await page.waitForFunction(() => window.location.pathname.includes('/customer/products') && window.location.search.includes('category=Groceries'), { timeout: 5000 })
    const customerCatUrl = page.url()
    await page.waitForSelector('#cat-filter')
    const activeCategory = await page.evaluate(() => {
      const select = document.querySelector('#cat-filter')
      return select ? select.value : null
    })
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'def_acc_004_category_deep_link.png') })

    const p004Passed = chipHref?.includes('category=Groceries') && loginUrlWithCat.includes('category=Groceries') && customerCatUrl.includes('/customer/products?category=Groceries') && activeCategory === 'Groceries'
    record('DEF-ACC-004', 'Category Chip Deep-Linked through Login to Filtered Catalog', p004Passed,
      `chipHref=${chipHref}, loginUrl=${loginUrlWithCat}, finalUrl=${customerCatUrl}, activeCat=${activeCategory}`)

    // -------------------------------------------------------------------------
    // DEF-ACC-005: Order Details Escape Key Dismisses Cancel Modal
    // -------------------------------------------------------------------------
    console.log('\n--- Verifying DEF-ACC-005: Cancel Order Modal Escape Key Handler ---')
    await setSession(page, customerUser)
    await page.goto(`${BASE_URL}/customer/orders/ord-1001`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.btn-outline-danger.btn-sm')

    // Open cancel modal
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Cancel Order'))
      if (btn) btn.click()
    })
    await page.waitForSelector('.modal-backdrop')
    const modalVisibleBefore = await page.evaluate(() => !!document.querySelector('.modal-backdrop'))

    // Press Escape key
    await page.keyboard.press('Escape')
    await new Promise((r) => setTimeout(r, 400))
    const modalVisibleAfter = await page.evaluate(() => !!document.querySelector('.modal-backdrop'))

    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'def_acc_005_escape_modal.png') })
    const p005Passed = modalVisibleBefore && !modalVisibleAfter
    record('DEF-ACC-005', 'Escape Key Closes Cancel Order Modal', p005Passed,
      `beforeEscape=${modalVisibleBefore}, afterEscape=${modalVisibleAfter}`)

    // -------------------------------------------------------------------------
    // DEF-ACC-006: Wishlist Button Classes Alignment
    // -------------------------------------------------------------------------
    console.log('\n--- Verifying DEF-ACC-006: Wishlist Button Classes ---')
    await setSession(page, customerUser)
    await page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('shopnear_state_v2') || '{}')
      state.wishlist = ['prod-01']
      localStorage.setItem('shopnear_state_v2', JSON.stringify(state))
    })
    await page.goto(`${BASE_URL}/customer/wishlist`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.catalog-product-card')

    const buttonClassesCheck = await page.evaluate(() => {
      const headerBtn = document.querySelector('.portal-page-header .btn')
      const cardActions = Array.from(document.querySelectorAll('.product-card-actions button')).map(b => b.className)
      const legacyPortalBtns = document.querySelectorAll('.portal-btn')
      return {
        headerBtnClasses: headerBtn?.className || '',
        cardActionClasses: cardActions,
        legacyPortalBtnCount: legacyPortalBtns.length
      }
    })
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'def_acc_006_wishlist_buttons.png') })

    const p006Passed = buttonClassesCheck.headerBtnClasses.includes('btn btn-outline') &&
      buttonClassesCheck.cardActionClasses.some(c => c.includes('btn btn-primary btn-sm')) &&
      buttonClassesCheck.cardActionClasses.some(c => c.includes('btn btn-outline btn-sm')) &&
      buttonClassesCheck.legacyPortalBtnCount === 0
    record('DEF-ACC-006', 'Wishlist Uses Standard Button Classes', p006Passed,
      `header=${buttonClassesCheck.headerBtnClasses}, cardActions=${JSON.stringify(buttonClassesCheck.cardActionClasses)}, legacyPortalCount=${buttonClassesCheck.legacyPortalBtnCount}`)

    // -------------------------------------------------------------------------
    // DEF-ACC-007: Customer Orders Breadcrumb Bar
    // -------------------------------------------------------------------------
    console.log('\n--- Verifying DEF-ACC-007: Customer Orders Breadcrumb Bar ---')
    await setSession(page, customerUser)
    await page.goto(`${BASE_URL}/customer/orders`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.breadcrumb-bar')

    const breadcrumbCheck = await page.evaluate(() => {
      const bar = document.querySelector('.breadcrumb-bar')
      const link = bar?.querySelector('a')
      return {
        exists: !!bar,
        href: link?.getAttribute('href') || '',
        text: link?.textContent.trim() || ''
      }
    })
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'def_acc_007_orders_breadcrumb.png') })

    const p007Passed = breadcrumbCheck.exists && breadcrumbCheck.href === '/customer' && breadcrumbCheck.text.includes('Back to Customer Dashboard')
    record('DEF-ACC-007', 'Customer Orders Breadcrumb Links to /customer', p007Passed,
      `exists=${breadcrumbCheck.exists}, href=${breadcrumbCheck.href}, text="${breadcrumbCheck.text}"`)

    // -------------------------------------------------------------------------
    // DEF-ACC-008: Wishlist Empty State Category Discovery Chips
    // -------------------------------------------------------------------------
    console.log('\n--- Verifying DEF-ACC-008: Wishlist Empty State Discovery Chips ---')
    await setSession(page, customerUser)
    await page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('shopnear_state_v2') || '{}')
      state.wishlist = []
      localStorage.setItem('shopnear_state_v2', JSON.stringify(state))
    })
    await page.goto(`${BASE_URL}/customer/wishlist`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.empty-state-box')

    const emptyWishlistCheck = await page.evaluate(() => {
      const emptyBox = document.querySelector('.empty-state-box')
      const chips = emptyBox ? Array.from(emptyBox.querySelectorAll('.chip')) : []
      return {
        hasEmptyBox: !!emptyBox,
        chipCount: chips.length,
        chipTexts: chips.map(c => c.textContent.trim()),
        chipHrefs: chips.map(c => c.getAttribute('href'))
      }
    })
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'def_acc_008_wishlist_empty_chips.png') })

    const p008Passed = emptyWishlistCheck.hasEmptyBox && emptyWishlistCheck.chipCount >= 4 &&
      emptyWishlistCheck.chipHrefs.some(h => h.includes('category=Electronics'))
    record('DEF-ACC-008', 'Wishlist Empty State Features Category Discovery Chips', p008Passed,
      `chipCount=${emptyWishlistCheck.chipCount}, chips=${JSON.stringify(emptyWishlistCheck.chipTexts)}`)

    // -------------------------------------------------------------------------
    // DEF-ACC-009: Seller Pending Verification Step Timeline
    // -------------------------------------------------------------------------
    console.log('\n--- Verifying DEF-ACC-009: Seller Pending 3-Step Timeline ---')
    await setSession(page, pendingSellerUser)
    await page.goto(`${BASE_URL}/seller/pending`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.timeline-steps-row')

    const pendingTimelineCheck = await page.evaluate(() => {
      const timeline = document.querySelector('.timeline-steps-row')
      const steps = timeline ? Array.from(timeline.querySelectorAll('.timeline-step')) : []
      return {
        exists: !!timeline,
        stepCount: steps.length,
        labels: steps.map(s => s.querySelector('.step-label')?.textContent.trim()),
        hasCompleted: steps.some(s => s.classList.contains('completed')),
        hasActive: steps.some(s => s.classList.contains('active'))
      }
    })
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'def_acc_009_seller_pending_timeline.png') })

    const p009Passed = pendingTimelineCheck.exists && pendingTimelineCheck.stepCount === 3 &&
      pendingTimelineCheck.hasCompleted && pendingTimelineCheck.hasActive &&
      pendingTimelineCheck.labels.includes('Application Submitted') &&
      pendingTimelineCheck.labels.includes('Field & KYC Audit')
    record('DEF-ACC-009', 'Seller Pending Has Responsive 3-Step Timeline', p009Passed,
      `steps=${pendingTimelineCheck.stepCount}, labels=${JSON.stringify(pendingTimelineCheck.labels)}`)

    // -------------------------------------------------------------------------
    // DEF-ACC-010: Admin Applications Seller Suspension Confirmation Modal
    // -------------------------------------------------------------------------
    console.log('\n--- Verifying DEF-ACC-010: Admin Seller Suspension Confirmation Modal ---')
    await setSession(page, adminUser)
    await page.goto(`${BASE_URL}/admin/applications`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.portal-filter-tabs')

    // Click on Approved tab
    await page.evaluate(() => {
      const tab = Array.from(document.querySelectorAll('.portal-filter-tab')).find(t => t.textContent.includes('APPROVED'))
      if (tab) tab.click()
    })
    await new Promise((r) => setTimeout(r, 400))

    // Click Suspend button on first approved merchant
    const suspendBtnExists = await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Suspend')
      if (btn) {
        btn.click()
        return true
      }
      return false
    })
    await page.waitForSelector('.modal-container')

    const modalCheck = await page.evaluate(() => {
      const modal = document.querySelector('.modal-container')
      const title = modal?.querySelector('h2')?.textContent || ''
      const cancelBtn = Array.from(modal?.querySelectorAll('button') || []).find(b => b.textContent.trim() === 'Cancel')
      const confirmBtn = Array.from(modal?.querySelectorAll('button') || []).find(b => b.textContent.trim() === 'Confirm Suspension')
      return {
        modalVisible: !!modal,
        title,
        hasCancelBtn: !!cancelBtn,
        hasConfirmBtn: !!confirmBtn
      }
    })
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'def_acc_010_suspend_modal.png') })

    // Dismiss modal cleanly via Cancel
    await page.evaluate(() => {
      const cancelBtn = Array.from(document.querySelectorAll('.modal-container button')).find(b => b.textContent.trim() === 'Cancel')
      if (cancelBtn) cancelBtn.click()
    })
    await new Promise((r) => setTimeout(r, 300))

    const p010Passed = suspendBtnExists && modalCheck.modalVisible && modalCheck.title.includes('Suspend Merchant') && modalCheck.hasConfirmBtn
    record('DEF-ACC-010', 'Admin Suspension Prompts Confirmation Modal', p010Passed,
      `btnClicked=${suspendBtnExists}, modalVisible=${modalCheck.modalVisible}, title="${modalCheck.title}", hasConfirmBtn=${modalCheck.hasConfirmBtn}`)

    // -------------------------------------------------------------------------
    // DEF-ACC-011: Seller Hero Profile Card Teal Theme Gradient
    // -------------------------------------------------------------------------
    console.log('\n--- Verifying DEF-ACC-011: Seller Hero Card Teal Gradient ---')
    await setSession(page, customerUser)
    await page.goto(`${BASE_URL}/customer/sellers/usr-seller-01`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.seller-hero-profile-card')

    const gradientCheck = await page.evaluate(() => {
      const card = document.querySelector('.seller-hero-profile-card')
      if (!card) return { error: 'seller-hero-profile-card not found' }
      const bg = window.getComputedStyle(card).backgroundImage
      return { bg }
    })
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'def_acc_011_seller_hero_teal.png') })

    const p011Passed = gradientCheck.bg?.includes('15, 118, 110') || gradientCheck.bg?.includes('17, 94, 89')
    record('DEF-ACC-011', 'Seller Hero Card Uses Deep Teal Gradient', p011Passed,
      `bg=${gradientCheck.bg}`)

    // -------------------------------------------------------------------------
    // DEF-ACC-012: Seller Application Document Format & Size Guidance
    // -------------------------------------------------------------------------
    console.log('\n--- Verifying DEF-ACC-012: Seller Application Format Guidance ---')
    await setSession(page, null)
    await page.goto(`${BASE_URL}/seller/apply`, { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('.field-hint')

    const formatHintCheck = await page.evaluate(() => {
      const hint = document.querySelector('.field-hint')
      const docInput = document.querySelector('#seller-doc-file')
      return {
        hasHint: !!hint,
        hintText: hint?.textContent.trim() || '',
        hasDocInput: !!docInput
      }
    })
    await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'def_acc_012_seller_apply_guidance.png') })

    const p012Passed = formatHintCheck.hasHint && formatHintCheck.hintText.includes('PDF, JPG, PNG') && formatHintCheck.hasDocInput
    record('DEF-ACC-012', 'Seller Application Displays Format & Max Size Hint', p012Passed,
      `hasHint=${formatHintCheck.hasHint}, text="${formatHintCheck.hintText}", hasInput=${formatHintCheck.hasDocInput}`)

    // -------------------------------------------------------------------------
    // MULTI-VIEWPORT RESPONSIVE AUDIT ACROSS 9 STANDARD VIEWPORTS
    // -------------------------------------------------------------------------
    console.log('\n--- Verifying Responsive Integrity Across 9 Viewports ---')
    let multiVpPassed = true
    for (const vp of VIEWPORTS) {
      await page.setViewport({ width: vp.width, height: vp.height })
      await page.goto(`${BASE_URL}/customer/products`, { waitUntil: 'domcontentloaded' })
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
      if (overflow) {
        multiVpPassed = false
        console.log(`❌ Viewport ${vp.name} (${vp.width}x${vp.height}) has horizontal overflow!`)
      }
    }
    console.log(`Multi-viewport overflow check: ${multiVpPassed ? '✅ 0 Overflows across all 9 viewports' : '❌ Overflow detected'}`)

  } catch (err) {
    console.error('Fatal error during verification:', err)
  } finally {
    await browser.close()
  }

  console.log('\n=================================================================')
  console.log('SUMMARY SCORECARD:')
  console.log('=================================================================')
  const passedCount = results.filter(r => r.passed).length
  console.log(`Total Verified Defects: ${results.length}/12`)
  console.log(`Passed: ${passedCount}`)
  console.log(`Failed: ${results.length - passedCount}`)
  console.log('=================================================================')

  if (passedCount === 12) {
    console.log('🎉 ALL 12 ACCEPTANCE DEFECTS SUCCESSFULLY RESOLVED AND VERIFIED!')
    process.exit(0)
  } else {
    console.error('⚠️ SOME DEFECTS FAILED VERIFICATION. REVIEW LOGS.')
    process.exit(1)
  }
}

verifyAll12Defects()
