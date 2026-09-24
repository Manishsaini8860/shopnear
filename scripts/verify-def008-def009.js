import puppeteer from 'puppeteer-core'

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const BASE_URL = 'http://127.0.0.1:3000'

const MOBILE_VIEWPORTS = [
  { name: 'mobile_375x812', width: 375, height: 812 },
  { name: 'mobile_390x844', width: 390, height: 844 },
  { name: 'mobile_412x915', width: 412, height: 915 }
]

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

const adminUser = {
  id: 'usr-admin-01',
  email: 'admin@shopnear.local',
  full_name: 'Admin Moderator',
  account_type: 'admin'
}

async function verifyBackdrops() {
  console.log('=== STARTING DEF-008 & DEF-009 BROWSER VERIFICATION ===\n')
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  })

  const page = await browser.newPage()

  async function setAuth(user) {
    if (user) {
      await page.evaluate((u) => {
        localStorage.setItem('shopnear_current_user', JSON.stringify(u))
      }, user)
    } else {
      await page.evaluate(() => {
        localStorage.removeItem('shopnear_current_user')
      })
    }
  }

  // Initial load to establish origin
  await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' })

  const results = {
    seller: {},
    admin: {}
  }

  // TEST SELLER PORTAL ACROSS 375, 390, 412
  console.log('--- TESTING SELLER MOBILE SIDEBAR & BACKDROP ---')
  for (const vp of MOBILE_VIEWPORTS) {
    console.log(`\nTesting Seller on ${vp.name} (${vp.width}x${vp.height})...`)
    await page.setViewport({ width: vp.width, height: vp.height })
    await setAuth(sellerUser)
    await page.goto(`${BASE_URL}/seller`, { waitUntil: 'domcontentloaded' })
    await new Promise((r) => setTimeout(r, 150))

    // 1. Initial state (sidebar closed, backdrop does not exist)
    const initialCheck = await page.evaluate(() => {
      const sidebar = document.querySelector('.seller-sidebar')
      const backdrop = document.querySelector('.portal-sidebar-backdrop')
      return {
        sidebarOpen: sidebar ? sidebar.classList.contains('sidebar-open') : false,
        backdropExists: !!backdrop
      }
    })

    // 2. Open mobile sidebar
    await page.click('.seller-menu-toggle')
    await new Promise((r) => setTimeout(r, 200))

    // 3. Inspect open sidebar & backdrop
    const openCheck = await page.evaluate(() => {
      const sidebar = document.querySelector('.seller-sidebar')
      const backdrop = document.querySelector('.portal-sidebar-backdrop')
      if (!backdrop || !sidebar) {
        return { error: 'elements not found', hasBackdrop: !!backdrop, hasSidebar: !!sidebar }
      }
      const bStyle = window.getComputedStyle(backdrop)
      const sStyle = window.getComputedStyle(sidebar)
      const bZ = parseInt(bStyle.zIndex, 10) || 0
      const sZ = parseInt(sStyle.zIndex, 10) || 0
      const sRect = sidebar.getBoundingClientRect()
      const bRect = backdrop.getBoundingClientRect()

      return {
        sidebarVisible: sRect.left >= 0 && sRect.width > 0,
        sidebarZ: sZ,
        backdropZ: bZ,
        sidebarAboveBackdrop: sZ > bZ,
        backdropPosition: bStyle.position,
        backdropBg: bStyle.backgroundColor,
        isDimmed: bStyle.backgroundColor.includes('rgba') && !bStyle.backgroundColor.includes('rgba(0, 0, 0, 0)'),
        backdropInsetFull: bRect.width >= window.innerWidth && bRect.height >= window.innerHeight,
        backdropWidth: bRect.width,
        backdropHeight: bRect.height
      }
    })

    // 4. Click the backdrop to dismiss
    // Click at coordinate (300, 300) which is on the dimmed backdrop outside the 260px sidebar
    await page.mouse.click(vp.width - 20, vp.height / 2)
    await new Promise((r) => setTimeout(r, 300))

    // 5. Verify sidebar is closed and backdrop is removed
    const closeCheck = await page.evaluate(() => {
      const sidebar = document.querySelector('.seller-sidebar')
      const backdrop = document.querySelector('.portal-sidebar-backdrop')
      return {
        sidebarOpen: sidebar ? sidebar.classList.contains('sidebar-open') : false,
        backdropExists: !!backdrop,
        closedSuccessfully: sidebar && !sidebar.classList.contains('sidebar-open') && !backdrop
      }
    })

    results.seller[vp.name] = { initialCheck, openCheck, closeCheck }
    console.log(`Seller ${vp.name} result:`, {
      position: openCheck.backdropPosition,
      isDimmed: openCheck.isDimmed,
      sidebarAboveBackdrop: openCheck.sidebarAboveBackdrop,
      closedOnClick: closeCheck.closedSuccessfully
    })
  }

  // TEST ADMIN PORTAL ACROSS 375, 390, 412
  console.log('\n--- TESTING ADMIN MOBILE SIDEBAR & BACKDROP ---')
  for (const vp of MOBILE_VIEWPORTS) {
    console.log(`\nTesting Admin on ${vp.name} (${vp.width}x${vp.height})...`)
    await page.setViewport({ width: vp.width, height: vp.height })
    await setAuth(adminUser)
    await page.goto(`${BASE_URL}/admin`, { waitUntil: 'domcontentloaded' })
    await new Promise((r) => setTimeout(r, 150))

    // 1. Initial state
    const initialCheck = await page.evaluate(() => {
      const sidebar = document.querySelector('.admin-sidebar')
      const backdrop = document.querySelector('.portal-sidebar-backdrop')
      return {
        sidebarOpen: sidebar ? sidebar.classList.contains('sidebar-open') : false,
        backdropExists: !!backdrop
      }
    })

    // 2. Open mobile sidebar
    await page.click('.admin-menu-toggle')
    await new Promise((r) => setTimeout(r, 200))

    // 3. Inspect open sidebar & backdrop
    const openCheck = await page.evaluate(() => {
      const sidebar = document.querySelector('.admin-sidebar')
      const backdrop = document.querySelector('.portal-sidebar-backdrop')
      if (!backdrop || !sidebar) {
        return { error: 'elements not found', hasBackdrop: !!backdrop, hasSidebar: !!sidebar }
      }
      const bStyle = window.getComputedStyle(backdrop)
      const sStyle = window.getComputedStyle(sidebar)
      const bZ = parseInt(bStyle.zIndex, 10) || 0
      const sZ = parseInt(sStyle.zIndex, 10) || 0
      const sRect = sidebar.getBoundingClientRect()
      const bRect = backdrop.getBoundingClientRect()

      return {
        sidebarVisible: sRect.left >= 0 && sRect.width > 0,
        sidebarZ: sZ,
        backdropZ: bZ,
        sidebarAboveBackdrop: sZ > bZ,
        backdropPosition: bStyle.position,
        backdropBg: bStyle.backgroundColor,
        isDimmed: bStyle.backgroundColor.includes('rgba') && !bStyle.backgroundColor.includes('rgba(0, 0, 0, 0)'),
        backdropInsetFull: bRect.width >= window.innerWidth && bRect.height >= window.innerHeight,
        backdropWidth: bRect.width,
        backdropHeight: bRect.height
      }
    })

    // 4. Click the backdrop to dismiss
    await page.mouse.click(vp.width - 20, vp.height / 2)
    await new Promise((r) => setTimeout(r, 300))

    // 5. Verify sidebar is closed and backdrop is removed
    const closeCheck = await page.evaluate(() => {
      const sidebar = document.querySelector('.admin-sidebar')
      const backdrop = document.querySelector('.portal-sidebar-backdrop')
      return {
        sidebarOpen: sidebar ? sidebar.classList.contains('sidebar-open') : false,
        backdropExists: !!backdrop,
        closedSuccessfully: sidebar && !sidebar.classList.contains('sidebar-open') && !backdrop
      }
    })

    results.admin[vp.name] = { initialCheck, openCheck, closeCheck }
    console.log(`Admin ${vp.name} result:`, {
      position: openCheck.backdropPosition,
      isDimmed: openCheck.isDimmed,
      sidebarAboveBackdrop: openCheck.sidebarAboveBackdrop,
      closedOnClick: closeCheck.closedSuccessfully
    })
  }

  await browser.close()
  console.log('\n=== DEF-008 & DEF-009 VERIFICATION COMPLETE ===')
}

verifyBackdrops().catch(console.error)
