# ShopNear Master User QA Defect Register

**Status:** 100% RESOLVED & VERIFIED (17 of 17 Fixed)  
**Verification Date:** September 23, 2026  
**Implementation Details:** See [SHOPNEAR_MASTER_UI_UX_IMPLEMENTATION_REPORT.md](file:///c:/ShopNear/ShopNear/ShopNear/SHOPNEAR_MASTER_UI_UX_IMPLEMENTATION_REPORT.md)  
**Automated Verification Suite:** `scripts/verify-all-17-defects.js` (All 17 tests passed)  

---

### DEF-01
- **ID:** `DEF-01`
- **PORTAL:** Customer
- **ROUTE:** `/customer`, `/customer/products`, `/customer/compare`, `/customer/sellers`, `/customer/orders`, `/customer/wishlist`, `/customer/profile`
- **VIEWPORT:** Tablet Landscape (`1024 × 768 px`) & Small Laptops (`1025px`–`1140px`)
- **SEVERITY:** **P1**
- **CATEGORY:** Header / Navigation / Responsive
- **SCREENSHOT:** `test-artifacts/deep-interactions/tablet_customer_dash_tablet_landscape.png`
- **USER IMPACT:** Shoppers on iPad landscape and compact laptops cannot see their profile avatar, user name, or Sign Out button because the header navigation overflows the viewport width and pushes the user profile off-screen.
- **WHAT THE USER SEES:** The header displays the logo, shopper badge, location badge, 5 navigation links (`Nearby Products`, `Compare`, `Stores`, `Orders`, `Saved`), and the cart Bag button. The right edge of the header terminates abruptly at the Bag icon; the user profile menu and Sign Out button are completely hidden off-screen to the right.
- **WHY IT LOOKS WRONG:** Content is clipped horizontally with no scrollbar; the primary session controls (profile and logout) become inaccessible.
- **LIKELY ROOT CAUSE:** The desktop navigation breakpoint is set to `@media (max-width: 768px)`. Between `769px` and `1140px`, all desktop navigation links plus the location pill remain visible horizontally (~1060px total width), exceeding the 1024px viewport.
- **RECOMMENDED FIX:** Increase the mobile nav breakpoint to `1080px`, or at `@media (max-width: 1140px)` hide the text labels of the navigation links (icon-only mode with tooltips) and compact the location badge padding so that the user profile menu remains 100% visible on 1024px screens.
- **FILES LIKELY INVOLVED:** `src/App.css`, `src/components/layouts/CustomerLayout.jsx`
- **RISK OF FIX:** Low.
- **DEPENDENCIES:** None.

---

### DEF-02
- **ID:** `DEF-02`
- **PORTAL:** Admin
- **ROUTE:** `/admin/applications`
- **VIEWPORT:** Mobile (`375 × 812 px`, `390 × 844 px`, `412 × 915 px`)
- **SEVERITY:** **P1**
- **CATEGORY:** Modals / Forms / Responsive
- **SCREENSHOT:** `test-artifacts/deep-interactions/adm_kyc_modal_mobile_375.png`
- **USER IMPACT:** Platform administrators accessing the merchant KYC verification modal from a smartphone cannot read the merchant's email address or street address, and cannot properly view the primary action button to approve the application.
- **WHAT THE USER SEES:**
  1. Close button `✕` collides and overlaps with the modal title text (`Merchant Verification KYC: Apex Mobile Care & Gadgets`).
  2. The 2-column info box forces email and address into 150px columns, causing text to clip: `pending_seller@shopnear.l` and `Atta Marl`.
  3. Action buttons are arranged in a horizontal row that exceeds 400px; the primary button is clipped on the left edge as `orefront` instead of `Approve & Grant Storefront`.
- **WHY IT LOOKS WRONG:** Text truncation, overlapping UI elements, and off-screen buttons make the modal feel completely broken on mobile devices.
- **LIKELY ROOT CAUSE:** `AdminApplicationsPage.jsx` uses hardcoded inline styles `gridTemplateColumns: '1fr 1fr'` for details and `display: flex; justifyContent: 'flex-end'` without `flex-wrap: wrap` on button groups; modal container lacks responsive mobile padding and max-width constraints.
- **RECOMMENDED FIX:** Add responsive CSS classes to the modal: on `@media (max-width: 640px)`, set detail grid to `grid-template-columns: 1fr`, stack action buttons vertically (`flex-direction: column-reverse; width: 100%`), and give the title adequate right padding (`padding-right: 36px`) so the close button never overlaps.
- **FILES LIKELY INVOLVED:** `src/pages/admin/AdminApplicationsPage.jsx`, `src/App.css`
- **RISK OF FIX:** Low.
- **DEPENDENCIES:** None.

---

### DEF-03
- **ID:** `DEF-03`
- **PORTAL:** Seller
- **ROUTE:** `/seller/products`
- **VIEWPORT:** Mobile (`375 × 812 px`, `390 × 844 px`, `412 × 915 px`)
- **SEVERITY:** **P1**
- **CATEGORY:** Modals / Responsive / Forms
- **SCREENSHOT:** `test-artifacts/deep-interactions/sel_add_product_modal_375.png`
- **USER IMPACT:** Local shopkeepers trying to add a new inventory item from their smartphones cannot submit the form because the modal height exceeds the mobile screen and the submit button is cut off off-screen at the bottom.
- **WHAT THE USER SEES:** The modal displays fields down to "Description & Specifications". The bottom of the modal card hits the bottom of the screen; the "Allow customer walk-in store pickup" checkbox, the "Cancel" button, and the "Publish Product →" CTA button are completely cut off below the viewport.
- **WHY IT LOOKS WRONG:** The merchant has no visible way to complete the action; scrolling inside the modal is not enabled.
- **LIKELY ROOT CAUSE:** `.modal-window` lacks `max-height: 90vh; overflow-y: auto;` or a fixed-scroll content wrapper, causing long forms to overflow outside the mobile viewport boundary.
- **RECOMMENDED FIX:** Set `.modal-window` to `max-height: 90vh; display: flex; flex-direction: column;`, wrap form fields in an `overflow-y: auto; flex: 1;` container, and pin modal actions to the bottom with `position: sticky; bottom: 0; background: var(--bg-card);`.
- **FILES LIKELY INVOLVED:** `src/App.css`, `src/pages/seller/SellerProductsPage.jsx`
- **RISK OF FIX:** Low.
- **DEPENDENCIES:** None.

---

### DEF-04
- **ID:** `DEF-04`
- **PORTAL:** Customer
- **ROUTE:** `/customer/sellers/:id`
- **VIEWPORT:** All Viewports (`1280px`, `1440px`, `1920px`, `768px`, `375px`, `390px`, `412px`)
- **SEVERITY:** **P1**
- **CATEGORY:** Accessibility / Color Contrast / Typography
- **SCREENSHOT:** `test-artifacts/audit-screenshots/cust_06_seller_detail_desktop_1280.png`, `test-artifacts/audit-screenshots/cust_06_seller_detail_mobile_375.png`
- **USER IMPACT:** Buyers cannot easily read the physical store address, owner name, or rating, and cannot see the Google Maps link to visit the store in person. Fails WCAG AA accessibility standards severely (< 2:1 contrast).
- **WHAT THE USER SEES:** The hero card has a rich deep-blue gradient background (`#1e3a8a`). Over this background, the address (`📍 Physical Address: Shop 14, Main Commercial Complex...`) and proprietor details are rendered in dark slate gray (`#64748b`), making them almost invisible. The "Open in Google Maps" link also has dark text on dark blue.
- **WHY IT LOOKS WRONG:** Dark gray text on a deep blue background is an obvious color contrast failure that strains the human eye.
- **LIKELY ROOT CAUSE:** `CustomerSellerDetails.jsx` sets inline styles `color: var(--text-secondary)` on paragraphs inside `.seller-hero-profile-card`, overriding the card's `#ffffff` base color. The Google Maps button uses `.btn-ghost` which inherits default dark text.
- **RECOMMENDED FIX:** Remove conflicting inline styles in `CustomerSellerDetails.jsx`; enforce high-contrast white and light-indigo text in `.seller-hero-profile-card` in `App.css`; update the Google Maps button to `.btn-outline-light` with a white border and text.
- **FILES LIKELY INVOLVED:** `src/pages/customer/CustomerSellerDetails.jsx`, `src/App.css`
- **RISK OF FIX:** Very Low.
- **DEPENDENCIES:** None.

---

### DEF-05
- **ID:** `DEF-05`
- **PORTAL:** Admin
- **ROUTE:** `/admin/applications`, `/admin/sellers`
- **VIEWPORT:** Desktop (`1280 × 800 px`)
- **SEVERITY:** **P1**
- **CATEGORY:** Tables / Layout / Clipping
- **SCREENSHOT:** `test-artifacts/audit-screenshots/adm_02_applications_desktop_1280.png`, `test-artifacts/audit-screenshots/adm_04_sellers_desktop_1280.png`
- **USER IMPACT:** On standard 1280px laptop screens, admins cannot read action buttons clearly; headers clip to `ACTI` and buttons clip to `Vie...`, `Susp...`, and `Block...`, risking incorrect administrative actions.
- **WHAT THE USER SEES:** In 7-column admin tables, the rightmost column touches the card border and overflows, truncating the header and button labels.
- **WHY IT LOOKS WRONG:** Broken table layout on common 13-inch laptop displays.
- **LIKELY ROOT CAUSE:** The admin portal content area is ~1040px wide after deducting the 240px sidebar. Large cell padding (`16px 20px`) and unconstrained column min-widths exceed available width; table lacks a responsive horizontal scroll container.
- **RECOMMENDED FIX:** Wrap admin tables in `.portal-table-scroll-wrapper` with `overflow-x: auto; -webkit-overflow-scrolling: touch;`. Compact table cell padding to `10px 12px` and set `white-space: nowrap` with fixed button widths.
- **FILES LIKELY INVOLVED:** `src/App.css`, `src/pages/admin/AdminApplicationsPage.jsx`, `src/pages/admin/AdminSellersPage.jsx`
- **RISK OF FIX:** Low.
- **DEPENDENCIES:** None.

---

### DEF-06
- **ID:** `DEF-06`
- **PORTAL:** Admin & Seller
- **ROUTE:** `/admin/applications`, `/admin/sellers`, `/admin/reports`, `/seller/products`
- **VIEWPORT:** Mobile (`375 × 812 px`, `390 × 844 px`, `412 × 915 px`)
- **SEVERITY:** **P1**
- **CATEGORY:** Tables / Mobile / Responsive
- **SCREENSHOT:** `test-artifacts/audit-screenshots/adm_02_applications_mobile_375.png`, `test-artifacts/audit-screenshots/sel_02_products_mobile_375.png`, `test-artifacts/audit-screenshots/adm_07_reports_mobile_375.png`
- **USER IMPACT:** Mobile users cannot see any columns beyond Category (`CATEGO`, `TARGET`). Actions, prices, stock, and status are completely hidden off-screen with no visual scroll prompt.
- **WHAT THE USER SEES:** A rigid desktop `<table>` sliced off abruptly on the right side of the screen.
- **WHY IT LOOKS WRONG:** Desktop tables without responsive adaptations look broken and unusable on mobile phones.
- **LIKELY ROOT CAUSE:** No mobile card transform or horizontal scroll affordance is defined for portal data tables.
- **RECOMMENDED FIX:** Add `.portal-table-scroll-wrapper` with a visual gradient scroll cue, or on `@media (max-width: 640px)` transform table rows into clean mobile cards where each record displays item info, status badge, and action buttons in a stacked card.
- **FILES LIKELY INVOLVED:** `src/App.css`
- **RISK OF FIX:** Medium.
- **DEPENDENCIES:** None.

---

### DEF-07
- **ID:** `DEF-07`
- **PORTAL:** Customer
- **ROUTE:** `/customer/orders/:id`
- **VIEWPORT:** Mobile (`375 × 812 px`)
- **SEVERITY:** **P1**
- **CATEGORY:** Responsive / Steppers / Typography
- **SCREENSHOT:** `test-artifacts/audit-screenshots/cust_10_order_detail_mobile_375.png`
- **USER IMPACT:** Shoppers checking their delivery status on compact smartphones see broken, split words in the milestone tracker.
- **WHAT THE USER SEES:**
  - Step 2: `Confirme` on line 1, `d` on line 2.
  - Step 3: `Processin` on line 1, `g` on line 2.
- **WHY IT LOOKS WRONG:** Single-letter text wrapping looks like an amateur coding bug during the post-purchase reassurance experience.
- **LIKELY ROOT CAUSE:** 5 milestone steps are forced into a single horizontal row across ~315px of card width with `word-break: break-word` and insufficient column width.
- **RECOMMENDED FIX:** On `@media (max-width: 480px)`, transform the delivery milestone stepper into a vertical timeline (`flex-direction: column; align-items: flex-start`), or shorten labels to concise 1-word terms with reduced font size (`Placed`, `Confirm`, `Process`, `Shipped`, `Delivered`).
- **FILES LIKELY INVOLVED:** `src/App.css`, `src/pages/customer/CustomerOrderDetailsPage.jsx`
- **RISK OF FIX:** Low.
- **DEPENDENCIES:** None.

---

### DEF-08
- **ID:** `DEF-08`
- **PORTAL:** Seller
- **ROUTE:** `/seller/orders`
- **VIEWPORT:** Mobile (`375 × 812 px`)
- **SEVERITY:** **P1**
- **CATEGORY:** Header / Responsive / Typography
- **SCREENSHOT:** `test-artifacts/audit-screenshots/sel_03_orders_mobile_375.png`
- **USER IMPACT:** Merchants managing incoming orders on their phones encounter clipped page titles, fragmented order badges, and overflowing filter tabs.
- **WHAT THE USER SEES:**
  1. The page title `Order Fulfillment Pipeline` has trailing letters clipped off at the right screen edge.
  2. Order header wraps into two broken lines: `Order #SN-` on line 1, `94281` on line 2.
  3. Filter buttons (`All`, `Pending`, `Confirmed`, `Processing`, `Shipped`, `Delivered`) overflow horizontally with `Processing` sliced in half.
- **WHY IT LOOKS WRONG:** Visual clutter and clipped text create a chaotic merchant management interface.
- **LIKELY ROOT CAUSE:** Title has fixed `font-size: 1.8rem`; order card header uses `display: flex; justify-content: space-between` without `flex-wrap: wrap`; filter bar lacks touch scroll styling.
- **RECOMMENDED FIX:** Add mobile media queries: set title `font-size: 1.35rem`, add `flex-wrap: wrap; gap: 8px` on order header, and add `overflow-x: auto; -webkit-overflow-scrolling: touch; padding-bottom: 6px` to the filter pill bar.
- **FILES LIKELY INVOLVED:** `src/App.css`, `src/pages/seller/SellerOrdersPage.jsx`
- **RISK OF FIX:** Low.
- **DEPENDENCIES:** None.

---

### DEF-09
- **ID:** `DEF-09`
- **PORTAL:** Customer
- **ROUTE:** `/customer/products`
- **VIEWPORT:** Desktop (`1280px`, `1440px`, `1920px`) & Tablet (`768px`)
- **SEVERITY:** **P2**
- **CATEGORY:** Cards / Alignment / Vertical Rhythm
- **SCREENSHOT:** `test-artifacts/audit-screenshots/cust_02_products_desktop_1280.png`, `test-artifacts/audit-screenshots/cust_02_products_desktop_1440.png`
- **USER IMPACT:** The product catalog grid looks uneven; action buttons bounce up and down across the page, making fast browsing visually jarring.
- **WHAT THE USER SEES:** Card 1 ("Test Bulb new", short title, 1-line seller) has a compact height. Card 4 ("Philips 10W Smart LED Bulb (B22)", 2-line title, longer seller name "Sharma Electronics & Hardware") is **46px taller**. Its `Add to Cart` button sits noticeably lower than Card 1's button.
- **WHY IT LOOKS WRONG:** Misaligned button baselines and ragged card bottoms break visual rhythm in a commercial grid.
- **LIKELY ROOT CAUSE:** Card title link lacks `min-height`, seller info container lacks fixed minimum height, and `.card-actions-row` lacks `margin-top: auto`.
- **RECOMMENDED FIX:** Standardize `.card-title-link h3` to `min-height: 2.6em; -webkit-line-clamp: 2; display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden;`. Set `.card-seller-info` to `min-height: 2.2em`. Apply `margin-top: auto` to `.customer-product-card .card-actions-row`.
- **FILES LIKELY INVOLVED:** `src/App.css`
- **RISK OF FIX:** Low.
- **DEPENDENCIES:** None.

---

### DEF-10
- **ID:** `DEF-10`
- **PORTAL:** Public / Auth
- **ROUTE:** `/signup`
- **VIEWPORT:** Desktop (`1280 × 800 px`, `1440 × 900 px`)
- **SEVERITY:** **P2**
- **CATEGORY:** Buttons / Alignment
- **SCREENSHOT:** `test-artifacts/audit-screenshots/guest_signup_choice_desktop_1280.png`
- **USER IMPACT:** The central onboarding gateway feels lopsided to first-time visitors.
- **WHAT THE USER SEES:** The Shopper card description has 3 lines of text. The Seller card description has 4 lines of text. As a result, the `Register as Shopper →` button sits **18px higher** than the `Apply as Local Seller →` button.
- **WHY IT LOOKS WRONG:** Primary call-to-action buttons in side-by-side cards should share an identical horizontal baseline.
- **LIKELY ROOT CAUSE:** `.signup-choice-card` does not use flex column layout with `justify-content: space-between` or `margin-top: auto` on the CTA button.
- **RECOMMENDED FIX:** Add `display: flex; flex-direction: column; height: 100%` on `.signup-choice-card` and apply `margin-top: auto` on the button container.
- **FILES LIKELY INVOLVED:** `src/App.css`
- **RISK OF FIX:** Low.
- **DEPENDENCIES:** None.

---

### DEF-11
- **ID:** `DEF-11`
- **PORTAL:** Admin & Seller
- **ROUTE:** `/admin/promotions`, `/seller/premium`
- **VIEWPORT:** Desktop (`1280 × 800 px`, `1440 × 900 px`)
- **SEVERITY:** **P2**
- **CATEGORY:** Buttons / Alignment / Cards
- **SCREENSHOT:** `test-artifacts/audit-screenshots/adm_06_promotions_desktop_1280.png`, `test-artifacts/audit-screenshots/sel_05_premium_desktop_1280.png`
- **USER IMPACT:** Pricing tier cards look poorly formatted compared to standard modern marketplace subscription cards.
- **WHAT THE USER SEES:** The "Neighborhood Spotlight" card has 4 feature bullets. The "Community Power Merchant" card has 5 feature bullets. The "Configure Pricing" / "Select Plan" button on Card 1 sits **~35px higher** than on Card 2.
- **WHY IT LOOKS WRONG:** Asymmetric button baselines in side-by-side pricing cards look amateurish.
- **LIKELY ROOT CAUSE:** Feature bullet list lacks `flex: 1` to fill available vertical space; action container lacks `margin-top: auto`.
- **RECOMMENDED FIX:** Set `.premium-plan-card` to `display: flex; flex-direction: column; height: 100%`, make feature list `flex: 1`, and pin the button container with `margin-top: auto`.
- **FILES LIKELY INVOLVED:** `src/App.css`
- **RISK OF FIX:** Low.
- **DEPENDENCIES:** None.

---

### DEF-12
- **ID:** `DEF-12`
- **PORTAL:** Admin
- **ROUTE:** `/admin`
- **VIEWPORT:** Tablet Portrait (`768 × 1024 px`)
- **SEVERITY:** **P2**
- **CATEGORY:** Responsive / Grid / Whitespace
- **SCREENSHOT:** `test-artifacts/audit-screenshots/adm_01_dashboard_tablet_768.png`, `test-artifacts/deep-interactions/tablet_admin_dash_tablet_portrait.png`
- **USER IMPACT:** Creates a lopsided, hollow appearance in the primary administrator command center on tablets.
- **WHAT THE USER SEES:** 5 KPI cards break into 3 cards on the top row and 2 cards on the bottom row, leaving the 3rd slot on the bottom row completely blank.
- **WHY IT LOOKS WRONG:** Asymmetric orphan card placement looks accidental rather than intentionally designed.
- **LIKELY ROOT CAUSE:** Default `grid-template-columns: repeat(auto-fit, minmax(200px, 1fr))` on a ~700px content width naturally resolves to 3 columns, leaving 2 items on row 2.
- **RECOMMENDED FIX:** Add tablet-specific media query: on `@media (min-width: 641px) and (max-width: 1024px)`, set `grid-template-columns: repeat(3, 1fr)` and give the last card `grid-column: span 2` or use a structured 2-column layout.
- **FILES LIKELY INVOLVED:** `src/App.css`
- **RISK OF FIX:** Low.
- **DEPENDENCIES:** None.

---

### DEF-13
- **ID:** `DEF-13`
- **PORTAL:** Seller
- **ROUTE:** `/seller/products`
- **VIEWPORT:** Desktop (`1280 × 800 px`)
- **SEVERITY:** **P2**
- **CATEGORY:** Tables / Buttons / Clipping
- **SCREENSHOT:** `test-artifacts/audit-screenshots/sel_02_products_desktop_1280.png`
- **USER IMPACT:** Shopkeepers cannot clearly see the Delete action button label on 1280px laptops.
- **WHAT THE USER SEES:** The Delete button is truncated to `D...` with the trash icon cut off by the table border.
- **WHY IT LOOKS WRONG:** Clipped interactive controls look unpolished and reduce confidence.
- **LIKELY ROOT CAUSE:** Table container width is constrained; column min-widths push the Actions column slightly outside the visible overflow container.
- **RECOMMENDED FIX:** Set table layout to compact padding (`8px 10px` on action cells) and give the actions container `white-space: nowrap; min-width: 150px;`.
- **FILES LIKELY INVOLVED:** `src/App.css`
- **RISK OF FIX:** Low.
- **DEPENDENCIES:** None.

---

### DEF-14
- **ID:** `DEF-14`
- **PORTAL:** Customer
- **ROUTE:** All Customer routes on mobile
- **VIEWPORT:** Mobile (`375 × 812 px`, `390 × 844 px`, `412 × 915 px`)
- **SEVERITY:** **P2**
- **CATEGORY:** Navigation / Modals / UX
- **SCREENSHOT:** `test-artifacts/deep-interactions/mob_drawer_open_375.png`
- **USER IMPACT:** When opening the mobile navigation menu, the active page content underneath remains partially visible directly below the menu items without dimming, creating visual noise and distraction.
- **WHAT THE USER SEES:** The white mobile nav drawer floats over the page, and the hero title ("Welcome back, Priya") and action buttons ("Compare Nearby Sellers") peek out directly beneath the drawer border.
- **WHY IT LOOKS WRONG:** Modern mobile apps dim the background with a semi-transparent backdrop when opening a navigation menu.
- **LIKELY ROOT CAUSE:** `.mobile-nav-drawer` is styled as a dropdown box without a full-viewport backdrop overlay (`rgba(15, 23, 42, 0.5)`).
- **RECOMMENDED FIX:** Add a fixed backdrop overlay behind the mobile navigation drawer that covers the remaining viewport height and dismisses the menu on tap.
- **FILES LIKELY INVOLVED:** `src/App.css`, `src/components/layouts/CustomerLayout.jsx`
- **RISK OF FIX:** Low.
- **DEPENDENCIES:** None.

---

### DEF-15
- **ID:** `DEF-15`
- **PORTAL:** Customer
- **ROUTE:** `/customer/wishlist`
- **VIEWPORT:** Desktop (`1280px`, `1440px`, `1920px`)
- **SEVERITY:** **P3**
- **CATEGORY:** Whitespace / Empty State / Layout
- **SCREENSHOT:** `test-artifacts/audit-screenshots/cust_11_wishlist_desktop_1280.png`
- **USER IMPACT:** Page feels barren and deserted when a user has only 1 saved product.
- **WHAT THE USER SEES:** A single 280px product card pinned to the top-left corner, leaving ~75% of the screen as flat white empty space.
- **WHY IT LOOKS WRONG:** Lack of visual balance or contextual suggestions makes the screen feel unstyled.
- **LIKELY ROOT CAUSE:** Plain CSS grid without complementary recommendation tiles or max-width centering for single-item states.
- **RECOMMENDED FIX:** Add a subtle "Discover More Items from Neighborhood Shops" suggestion banner or empty-slot prompt when wishlist length is 1.
- **FILES LIKELY INVOLVED:** `src/pages/customer/CustomerWishlistPage.jsx`, `src/App.css`
- **RISK OF FIX:** Low.
- **DEPENDENCIES:** None.

---

### DEF-16
- **ID:** `DEF-16`
- **PORTAL:** Public
- **ROUTE:** `/` (Landing Page)
- **VIEWPORT:** Mobile (`375 × 812 px`)
- **SEVERITY:** **P3**
- **CATEGORY:** Responsive / Forms
- **SCREENSHOT:** `test-artifacts/audit-screenshots/guest_home_mobile_375.png`
- **USER IMPACT:** Search bar placeholder feels cramped on narrow mobile screens.
- **WHAT THE USER SEES:** The placeholder text `Search products or stores near you (e.g. LED bulbs, groceries)...` gets truncated tightly against the `Find Nearby` button inside the pill container.
- **WHY IT LOOKS WRONG:** Crowded text inside a pill input.
- **LIKELY ROOT CAUSE:** A single long placeholder string is used for both desktop and mobile.
- **RECOMMENDED FIX:** Use a concise placeholder for mobile (`Search local products or shops...`) or apply CSS text-overflow ellipsis with adequate right padding.
- **FILES LIKELY INVOLVED:** `src/pages/public/LandingPage.jsx`, `src/App.css`
- **RISK OF FIX:** Very Low.
- **DEPENDENCIES:** None.

---

### DEF-17
- **ID:** `DEF-17`
- **PORTAL:** Seller
- **ROUTE:** `/seller/orders`
- **VIEWPORT:** Ultra-Wide Desktop (`1920 × 1080 px`)
- **SEVERITY:** **P3**
- **CATEGORY:** Whitespace / Layout
- **SCREENSHOT:** `test-artifacts/audit-screenshots/sel_03_orders_desktop_1440.png`
- **USER IMPACT:** Single order card leaves wide, cavernous unused space on the right side of 24"–27" external monitors.
- **WHAT THE USER SEES:** The order card occupies ~700px, leaving over 1000px of empty space to the right.
- **WHY IT LOOKS WRONG:** Unconstrained single-item layout lacks focus on large displays.
- **LIKELY ROOT CAUSE:** Container lacks a max-width constraint for single-column order management.
- **RECOMMENDED FIX:** Set `max-width: 1240px; margin: 0 auto;` on the portal body container.
- **FILES LIKELY INVOLVED:** `src/App.css`
- **RISK OF FIX:** Very Low.
- **DEPENDENCIES:** None.


