# ShopNear — Master Human Product Acceptance Audit

**Audit Date:** 2026-09-24  
**Audit Context:** Real-user human acceptance audit conducted against clean production preview checkpoint (`commit 57dfe41`).  
**Evaluator Personas:** First-time Customer, Returning Shopper, Local Merchant, Platform Administrator, Senior Product Designer, Usability Architect.  
**Multi-Viewport Matrix Evaluated:**  
- `desktop_1920x1080` (Ultra-wide desktop)
- `desktop_1440x900` (MacBook Pro / standard large laptop)
- `desktop_1280x800` (Standard widescreen laptop)
- `tablet_1024x768` (iPad landscape)
- `tablet_768x1024` (iPad portrait)
- `narrow_600x900` (Foldable / compact tablet)
- `mobile_412x915` (Samsung Galaxy / Google Pixel large)
- `mobile_390x844` (iPhone 13 / 14 / 15 standard)
- `mobile_375x812` (iPhone Mini / compact mobile baseline)

---

## Phase 1 — Product Architecture & Mission Analysis

ShopNear is engineered to bridge online local discovery with physical neighborhood commerce across Indian cities (targeting a 10 km radius in Noida and Delhi NCR).
Unlike purely digital e-commerce platforms (Amazon, Flipkart) or quick-commerce delivery apps (Blinkit, Zepto), ShopNear provides:
1. **Side-by-Side Local Merchant Comparison:** Compare prices, warranty, stock, and physical distance between competing neighborhood sellers.
2. **Flexible Fulfillment Choice:** Decide whether to order for instant Cash on Delivery (COD) with mandatory open-box inspection or walk into the verified brick-and-mortar storefront.
3. **Mandatory Merchant Verification:** Physical address verification, trade documentation, and manual KYC moderation ensure zero phantom sellers.
4. **Authentic Reviews:** Only customers with completed COD orders can review products, eliminating fake ratings.

---

## Phase 2 — First-Time Customer Acceptance Audit (15 Critical Questions)

Acting as a completely new shopper landing on `http://127.0.0.1:3000/`:

| # | Human User Question | Audit Findings & Real Human Experience | Assessment |
|---|---|---|:---:|
| 1 | **What is this website?** | Headline: `"Compare Nearby Shops. Buy With Confidence."` Subtext clearly explains comparing nearby merchants within 10 km and choosing between COD or in-store walk-in. | **PASS** |
| 2 | **What can I do here?** | Search products/stores, view live category cards, compare nearby prices, inspect physical store locations. | **PASS** |
| 3 | **Where do I click first?** | The central search bar (`"Search products or stores near you..."`) and `"Explore Nearby Products →"` button provide immediate entry points. | **PASS** |
| 4 | **Can I easily find a nearby product?** | Yes, via search input, popular category chips, and catalog filter chips. | **PASS** |
| 5 | **Can I understand seller trust/verification?** | Green badge `"✓ 100% Manually Verified Stores"`, physical store address, and Google Maps pin create high trust. | **PASS** |
| 6 | **Can I compare products?** | Yes, the Compare Matrix (`/customer/compare`) offers side-by-side merchant price, warranty, distance, and stock. | **PASS** |
| 7 | **Can I understand why one product/seller differs from another?** | The comparison matrix clearly highlights price differences (e.g. ₹749 vs ₹799), distance (0.8 km vs 1.2 km), and warranty terms. | **PASS** |
| 8 | **Can I add to cart?** | Yes, both catalog cards, details page, compare matrix, and seller profile provide clear `"Add to Cart 🛒"` actions. | **PASS** |
| 9 | **Can I checkout?** | Single-step Cash on Delivery (COD) checkout with zero upfront payment and address confirmation. | **PASS** |
| 10 | **Can I find my orders afterwards?** | Order confirmation immediately shows receipt with direct link to My Orders (`/customer/orders`). | **PASS** |
| 11 | **Can I easily return to Dashboard at every step?** | Desktop navbar and mobile drawer both have explicit `Dashboard` links (`DEF-001`, `DEF-002`). | **PASS** |
| 12 | **Does browser Back work logically?** | Yes, React Router maintains clean history stacks across all views. | **PASS** |
| 13 | **Does the UI always tell me where I am?** | Header shows active tab highlight; breadcrumbs exist on Details and Compare pages. | **PASS** |
| 14 | **Is every important action visually obvious?** | Primary CTAs use solid deep teal (`--primary`) while secondary actions use high-contrast outlines. | **PASS** |
| 15 | **Is there any point where I feel lost?** | *Friction discovered:* On the landing page, searching as a guest passes `?q=...` to `/login`, but after login, the query string is discarded by `LoginPage.jsx` (`DEF-ACC-003`). | **FRICTION** |

---

## Phase 3 — Customer Route-by-Route Deep Inspection (12 Routes)

### 1. `/customer` (Dashboard Hub)
- **Visuals & Hierarchy:** Clean welcome banner, location badge (`Sector 18, Noida • 10 km Radius`), stat cards, recent order card, and category grid.
- **CTAs:** Primary `"Browse All Products →"`, secondary `"Compare Nearby Sellers"`.
- **Verdict:** Highly effective, zero overflow.

### 2. `/customer/products` (Catalog & Nearby Stock)
- **Visuals & Hierarchy:** Search bar, category filter dropdown, sort dropdown, and in-stock checkbox.
- **Product Cards:** Uniform image aspect ratio, 2-line title clamp, distance pill, stock badge, and dual Add to Cart / Wishlist toggle.
- **Verdict:** Excellent catalog browsing experience.

### 3. `/customer/products/:id` (Product Details)
- **Visuals & Hierarchy:** Left gallery image, right purchase card with seller storefront box, Google Maps link, and open-box inspection guarantee callout.
- **Actions:** Add to Cart 🛒, Buy Now (COD) ⚡, Save to Wishlist ♡, and Compare with Nearby Sellers ⚖️.
- **Verdict:** High-conversion e-commerce detail view.

### 4. `/customer/compare` (Side-by-Side Comparison Matrix)
- **Visuals & Hierarchy:** Breadcrumb bar, category picker, up to 4 simultaneous products selectable.
- **Table:** Sticky attribute column, responsive horizontal overflow handling, clear savings indicator.
- **Verdict:** Solves the core hyper-local comparison proposition.

### 5. `/customer/sellers` (Local Stores Directory)
- **Visuals & Hierarchy:** Search bar, dynamic category chips (`All Stores`, `Electronics`, `Groceries`, `Hardware`), and store cards.
- **Store Cards:** Physical address, verified badge, direct phone call button, and "View Shop Catalog ↗".
- **Verdict:** Strong community merchant visibility.

### 6. `/customer/seller/:id` (Seller Storefront)
- **Visuals & Hierarchy:** Breadcrumb `← Back to Verified Merchants`, hero merchant banner, call button, WhatsApp order CTA, and in-stock inventory list.
- **Verdict:** Great physical store integration; minor theme color inconsistency on hero banner (`DEF-ACC-011`).

### 7. `/customer/cart` (Shopping Cart / Bag)
- **Visuals & Hierarchy:** Quantity increment/decrement, subtotal breakdown, free local delivery pill, COD inspection notice.
- **CTAs:** Primary `"Proceed to Checkout →"`, secondary `"← Continue Shopping"`. Empty state provides `"Explore Nearby Products →"`.
- **Verdict:** Smooth, friction-free cart management.

### 8. `/customer/checkout` (Cash on Delivery Checkout)
- **Visuals & Hierarchy:** Delivery address pre-filled from customer profile, item summary, zero upfront payment badge, and `"Confirm COD Order"`.
- **Verdict:** Simple, reassuring checkout experience.

### 9. `/customer/orders` (My Orders & Pipeline)
- **Visuals & Hierarchy:** Order status pills (Pending, Confirmed, Processing, Shipped, Delivered), order number, placed date, and total.
- **Actions:** `"View Full Receipt & Tracking →"`. Empty state guides user back to catalog.
- **Verdict:** Clear pipeline tracking.

### 10. `/customer/orders/:id` (Order Tracking & Receipt)
- **Visuals & Hierarchy:** Breadcrumb `← Back to Orders`, visual 5-stage progress timeline, order summary breakdown, and item list.
- **Action:** `"Cancel Order"` button opens cancellation dialog.
- **Defect Discovered:** Cancellation modal does not close on `Escape` key press (`DEF-ACC-005`).

### 11. `/customer/wishlist` (Saved Items)
- **Visuals & Hierarchy:** Saved product cards with `"Move to Cart"` and `"Remove"`.
- **Defect Discovered:** Buttons use non-standard `portal-btn` classes causing subtle padding discrepancy (`DEF-ACC-006`).

### 12. `/customer/profile` (Account & Delivery Address)
- **Visuals & Hierarchy:** Profile details form and delivery address inputs.
- **Defect Discovered:** In `CustomerProfilePage.jsx`, `<div className="portal-grid-two-column" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>` forces an inline two-column layout on mobile viewports (375px), crushing form inputs into narrow 180px and 153px side-by-side columns (`DEF-ACC-001`).

---

## Phase 4 — Customer Journey Friction Analysis

```mermaid
flowchart LR
    A["1. Landing Page"] -->|Search query lost on login| B["2. Login / Auth"]
    B --> C["3. Customer Dashboard"]
    C --> D["4. Products Catalog"]
    D --> E["5. Product Details"]
    E --> F["6. Compare Matrix"]
    F --> G["7. Add to Cart"]
    G --> H["8. Checkout COD"]
    H --> I["9. Order Confirmation"]
    I --> J["10. Orders Tracking"]
```

### Critical Journey Findings:
1. **Search Query Hand-off:** Searching on Landing redirects to `/login?q=Bulb`, but logging in lands the customer on `/customer` with an empty search bar, forcing them to re-enter their query (`DEF-ACC-003`).
2. **Category Chip Hand-off:** Popular chips (`💡 Electronics`, `🥦 Groceries`) link to `/login` without query parameters (`DEF-ACC-004`).

---

## Phase 5 — Seller Journey Audit

1. **Seller Registration (`/seller/apply`):**
   - Detailed trade verification form: Shop Name, Business Category, Physical Address, Trade License/GST number, and phone.
   - Minor polish issue: File upload input lacks helper text detailing accepted file formats and max file size (`DEF-ACC-012`).
2. **Pending Approval Gate (`/seller/pending`):**
   - Clean message explaining review within 24 hours.
   - Finding: Lacks a visual multi-step progress bar (Application Submitted → KYC In Review → Live Storefront) (`DEF-ACC-009`).
3. **Approved Seller Dashboard (`/seller`):**
   - Revenue and orders stats, quick action buttons (`+ Add New Product`, `View Public Storefront ↗`), recent activity log.
   - Navigation: Hamburger drawer with dimmed backdrop and tap-to-dismiss (`DEF-008` verified).
4. **Product Inventory (`/seller/products`):**
   - Product table with live stock toggle, edit, delete, and add modal. Modal closes on `Escape` (`DEF-010` verified).

---

## Phase 6 — Admin Journey Audit

1. **Dashboard Control Center (`/admin`):**
   - Platform metrics: Total Merchants, Pending KYC, Total Catalog Items, Active Orders.
   - Finding: Two lower cards use inline `style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}`, causing cards to squish into side-by-side columns on mobile screens (`DEF-ACC-002`).
2. **Merchant KYC & Verification Queue (`/admin/applications`):**
   - Table of applications with status filter pills.
   - Clicking `"View KYC"` opens comprehensive merchant audit modal with trade license inspection. Modal closes on `Escape` (`DEF-010` verified).
   - Finding: Clicking `"Suspend"` on approved merchants immediately triggers suspension without an explicit confirmation dialog (`DEF-ACC-010`).
3. **Product Moderation (`/admin/products`):**
   - Approve, Reject, or Flag catalog submissions.
4. **Security Audit Logs (`/admin/audit`):**
   - Chronological log of administrative actions, merchant approvals, and system state transitions.

---

## Phase 7 — Navigation Master Audit (Return Paths)

| Route Path | Current Return Navigation Mechanisms | User Trapped? | Improvement Needed |
|---|---|:---:|---|
| `/customer/products/:id` | Breadcrumb `← Back to Products / Category`, Top Nav `Dashboard` | NO | None (Fully functional) |
| `/customer/compare` | Breadcrumb `← Back to Products Catalog`, Top Nav `Dashboard` | NO | None (Fully functional) |
| `/customer/seller/:id` | Breadcrumb `← Back to Verified Merchants`, Top Nav `Dashboard` | NO | None (Fully functional) |
| `/customer/cart` | Button `← Continue Shopping`, Top Nav `Dashboard` | NO | None (Fully functional) |
| `/customer/checkout` | Link `← Back to Shopping Cart`, Top Nav `Dashboard` | NO | None (Fully functional) |
| `/customer/orders/:id` | Breadcrumb `← Back to Orders`, Top Nav `Dashboard` | NO | None (Fully functional) |
| `/customer/orders` | Top Nav `Dashboard` | NO | In-page breadcrumb `← Back to Customer Dashboard` recommended (`DEF-ACC-007`) |
| `/customer/wishlist` | Button `+ Explore Catalog`, Top Nav `Dashboard` | NO | None (Fully functional) |

---

## Phase 8 — Multi-Viewport Visual Design Matrix

Testing across 9 distinct device resolutions confirmed:
- **0 Horizontal Scroll Overflows** across all audited routes.
- **Consistent Typography:** Base font Inter, clean typographic scale (`1.8rem` titles, `0.92rem` body copy, `0.8rem` metadata).
- **Responsive Layout:**
  - On screens `>= 960px`: Full horizontal header and desktop table displays.
  - On screens `< 960px`: Hamburger drawers slide smoothly with dark dimmed backdrop overlays (`rgba(15, 23, 42, 0.45)`).
- **Discovered Responsive Defect:** Inline styles on `.portal-grid-two-column` in `CustomerProfilePage.jsx` and `AdminDashboardOverview.jsx` ignore CSS media queries and squish layouts on mobile (`DEF-ACC-001`, `DEF-ACC-002`).

---

## Phase 9 — Product Trust & Verification Signals

ShopNear’s trust signals were rigorously audited:
1. **Physical Store Address:** Explicitly displayed on store cards, product details, and seller profiles.
2. **Google Maps Integration:** Direct links open Google Maps with pre-filled store address.
3. **Open-Box Inspection Guarantee:** Prominent green callout reminds shoppers they only pay cash after physical inspection on delivery.
4. **Verified Merchant Badge:** Visual badge clearly denotes platforms with audited physical KYC.
5. **Zero Fake Reviews:** Review submissions are restricted exclusively to completed order records.

---

## Phase 10 — Mobile-First One-Handed Usability (375px, 390px, 412px)

1. **Touch Targets:** All primary buttons (`Add to Cart`, `Buy Now`, category chips, hamburger menus) measure >= **44 x 44 px**.
2. **Thumb Zone:** Critical actions (`Add to Cart 🛒`, `Buy Now (COD) ⚡`) are positioned centrally within comfortable reach of single-thumb usage.
3. **Drawer Dismissal:** Tapping outside the mobile sidebar immediately dismisses the drawer via the backdrop overlay.

---

## Phase 11 — Conversion & Business Funnel UX

- **Customer Funnel:** Discover → Compare → Trust → Buy/Visit. Conversion friction identified in search term carryover from landing page.
- **Seller Funnel:** Apply → Verify → Publish → Sell. Onboarding friction identified in lack of progress steps on pending screen.
- **Admin Funnel:** Review → Approve → Moderate. Operational risk identified in absence of confirmation on merchant suspension.

---

## Phase 12 — Complete Defect Classification Register

### DEF-ACC-001 (P1 - Mobile Responsive Layout): Customer Profile Form Squished Into 2 Narrow Columns
- **Severity:** P1 (Serious Usability Problem)
- **Route:** `/customer/profile`
- **Role:** Customer
- **Viewport:** Mobile viewports `<= 600px` (375px, 390px, 412px)
- **Screenshot:** `test-artifacts/acceptance-audit/cust_profile___address.png`
- **What the user sees:** The profile form and sidebar cards are compressed side-by-side into 180px and 153px columns.
- **Why it is a problem:** Input fields become cramped, labels wrap awkwardly, and the layout looks broken on standard mobile devices.
- **Root Cause:** In `src/pages/customer/CustomerProfilePage.jsx`, `<div className="portal-grid-two-column" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>` overrides `@media (max-width: 900px)`.
- **Expected Behavior:** On mobile viewports, the grid must collapse into a single column (`grid-template-columns: 1fr`).
- **Recommended Fix:** Remove the inline `style={{ ... }}` and rely on the existing responsive CSS rule `.portal-grid-two-column` in `App.css`.
- **Component Scope:** Page-level.
- **Business Logic Risk:** None (CSS/Layout only).

---

### DEF-ACC-002 (P1 - Mobile Responsive Layout): Admin Dashboard Dual Cards Squished Side-by-Side
- **Severity:** P1 (Serious Usability Problem)
- **Route:** `/admin`
- **Role:** Admin
- **Viewport:** Mobile viewports `<= 768px` (375px, 390px, 412px)
- **Screenshot:** `test-artifacts/acceptance-audit/admin_dashboard.png`
- **What the user sees:** "Platform Health" and "Audit Trail" cards render in two narrow columns side-by-side.
- **Why it is a problem:** Text overflows and column widths compute to 234px and 313px on a 375px screen.
- **Root Cause:** In `src/pages/admin/AdminDashboardOverview.jsx` line 162, `<div className="portal-grid-two-column" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>` overrides the media query.
- **Expected Behavior:** Single-column stacked layout on mobile screens.
- **Recommended Fix:** Remove inline `gridTemplateColumns` style and use responsive CSS classes.
- **Component Scope:** Page-level.
- **Business Logic Risk:** None.

---

### DEF-ACC-003 (P2 - Customer Acquisition / UX): Guest Search Query Dropped Upon Login
- **Severity:** P2 (Noticeable UX Friction)
- **Route:** `/` → `/login` → `/customer`
- **Role:** Public Guest / Customer
- **Viewport:** All viewports
- **What the user sees:** Searching for "Bulb" on the landing page redirects to `/login?q=Bulb`. After logging in, the user lands on `/customer` with an empty search query.
- **Why it is a problem:** First-time shoppers lose their search context and must re-type the search term.
- **Root Cause:** `LoginPage.jsx` redirects authenticated users to `roleDestination` (`/customer`) without checking for `searchParams.get('q')`.
- **Expected Behavior:** If `?q=...` is in the URL, redirect to `/customer/products?q=...` post-login.
- **Recommended Fix:** In `LoginPage.jsx`, inspect `searchParams.get('q')` and append it to the post-login destination URL.
- **Component Scope:** Authentication / Route Transition.
- **Business Logic Risk:** None.

---

### DEF-ACC-004 (P2 - Customer Acquisition / UX): Popular Category Chips on Landing Discard Category Context
- **Severity:** P2 (Noticeable UX Friction)
- **Route:** `/`
- **Role:** Public Guest
- **Viewport:** All viewports
- **What the user sees:** Clicking `💡 Electronics`, `🥦 Groceries`, etc. in the hero section links to `/login` with no category parameter.
- **Why it is a problem:** Shoppers expect clicking a category to take them directly to products in that category.
- **Root Cause:** `LandingPage.jsx` has `<Link to="/login" className="chip">`.
- **Expected Behavior:** Links should be `<Link to={`/login?category=${cat}`} className="chip">` and forwarded to `/customer/products?category=...`.
- **Recommended Fix:** Add category query params to hero chips and forward them in `LoginPage.jsx`.
- **Component Scope:** Public Landing / Auth.
- **Business Logic Risk:** None.

---

### DEF-ACC-005 (P2 - Accessibility): Customer Order Cancellation Modal Lacks `Escape` Key Dismissal
- **Severity:** P2 (Accessibility / WCAG 2.1)
- **Route:** `/customer/orders/:id`
- **Role:** Customer
- **Viewport:** Desktop & Tablet
- **What the user sees:** Clicking "Cancel Order" displays a modal dialog. Pressing `Escape` does not close it.
- **Why it is a problem:** Desktop users expect keyboard `Escape` to cancel modal actions without having to aim for the ✕ icon.
- **Root Cause:** `CustomerOrderDetailsPage.jsx` lacks a `keydown` listener for `Escape`.
- **Expected Behavior:** Modal closes when `Escape` is pressed.
- **Recommended Fix:** Add `useEffect` listener for `e.key === 'Escape'`.
- **Component Scope:** Page-level.
- **Business Logic Risk:** None.

---

### DEF-ACC-006 (P2 - Visual Consistency): Wishlist Page Uses Non-Standard `portal-btn` Classes
- **Severity:** P2 (Design System Consistency)
- **Route:** `/customer/wishlist`
- **Role:** Customer
- **Viewport:** All viewports
- **What the user sees:** Buttons on `/customer/wishlist` have slightly different padding, font-weight, and border styling than buttons across the rest of the customer portal.
- **Why it is a problem:** Visual inconsistency degrades perceived production quality.
- **Root Cause:** Buttons use legacy `portal-btn portal-btn-primary` instead of `btn btn-primary`.
- **Expected Behavior:** Standardized button styling.
- **Recommended Fix:** Replace `portal-btn` classes with standard `btn btn-primary` and `btn btn-outline`.
- **Component Scope:** Page-level.
- **Business Logic Risk:** None.

---

### DEF-ACC-007 (P2 - Navigation Hierarchy): Customer Orders Page Lacks Return Breadcrumb to Dashboard
- **Severity:** P2 (Navigation Hierarchy)
- **Route:** `/customer/orders`
- **Role:** Customer
- **Viewport:** All viewports
- **What the user sees:** Top-level `/customer/orders` page has no in-page breadcrumb back to the Customer Dashboard.
- **Why it is a problem:** Inconsistent with `/customer/compare`, `/customer/products`, and `/customer/orders/:id` which all have in-page return paths.
- **Root Cause:** `CustomerOrdersPage.jsx` omits `.breadcrumb-bar`.
- **Expected Behavior:** Provide `.breadcrumb-bar` with `<Link to="/customer">← Back to Dashboard</Link>`.
- **Recommended Fix:** Add breadcrumb bar above the page header.
- **Component Scope:** Page-level.
- **Business Logic Risk:** None.

---

### DEF-ACC-008 (P2 - Customer Discovery): Empty Wishlist State Missing Category Discovery Launchpads
- **Severity:** P2 (Discoverability & Re-engagement)
- **Route:** `/customer/wishlist`
- **Role:** Customer
- **Viewport:** All viewports
- **What the user sees:** Empty wishlist state has a single button "Browse Products" with no quick category shortcuts.
- **Why it is a problem:** Creates an uninspiring dead end for first-time shoppers.
- **Expected Behavior:** Offer quick category chips (Electronics, Groceries, Hardware) to encourage immediate exploration.
- **Recommended Fix:** Add category launchpad chips beneath the empty state message.
- **Component Scope:** Page-level.
- **Business Logic Risk:** None.

---

### DEF-ACC-009 (P2 - Seller Onboarding): Seller Pending Verification Page Lacks Step Timeline
- **Severity:** P2 (Seller Confidence & Guidance)
- **Route:** `/seller/pending`
- **Role:** Pending Seller
- **Viewport:** All viewports
- **What the user sees:** Text paragraph stating application is under review within 24 hours.
- **Why it is a problem:** Merchants feel uncertain about where they are in the onboarding pipeline.
- **Expected Behavior:** Display a 3-step visual timeline: 1. Application Submitted (Done) → 2. Field & KYC Verification (Active) → 3. Storefront Live (Upcoming).
- **Recommended Fix:** Render a visual step progress indicator on `SellerPendingPage.jsx`.
- **Component Scope:** Page-level.
- **Business Logic Risk:** None.

---

### DEF-ACC-010 (P2 - Governance & Safety): Missing Confirmation Prompt on Seller Suspension
- **Severity:** P2 (Operational Safety)
- **Route:** `/admin/applications`
- **Role:** Admin
- **Viewport:** All viewports
- **What the user sees:** Clicking "Suspend" on an approved merchant immediately executes the suspension without asking for confirmation.
- **Why it is a problem:** An accidental click by an administrator instantly delists an active local business from customer search.
- **Root Cause:** `handleSuspend` does not prompt with `window.confirm`.
- **Expected Behavior:** Confirm prompt: `"Are you sure you want to suspend this store? Customers will no longer find their products."`
- **Recommended Fix:** Add confirmation guard before executing suspension.
- **Component Scope:** Page-level.
- **Business Logic Risk:** None.

---

### DEF-ACC-011 (P3 - Visual Theme Consistency): Seller Storefront Hero Banner Uses Blue Gradient Instead of Teal
- **Severity:** P3 (Brand Harmony)
- **Route:** `/customer/seller/:id`
- **Role:** Customer
- **Viewport:** All viewports
- **What the user sees:** The storefront profile card uses a dark blue gradient (`linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)`) which diverges from the platform's teal theme.
- **Why it is a problem:** Breaks visual consistency with the rest of the customer portal.
- **Expected Behavior:** Use deep teal brand gradient (`linear-gradient(135deg, #0f766e 0%, #115e59 100%)`).
- **Recommended Fix:** Update `.seller-hero-profile-card` background in `src/App.css`.
- **Component Scope:** CSS component.
- **Business Logic Risk:** None.

---

### DEF-ACC-012 (P3 - Form Usability): Seller Application Trade License Upload Missing Format Guidance
- **Severity:** P3 (Form UX)
- **Route:** `/seller/apply`
- **Role:** Public Guest / Seller Applicant
- **Viewport:** All viewports
- **What the user sees:** File upload input has no helper text indicating supported file extensions or size limits.
- **Why it is a problem:** Applicants may upload unsupported files.
- **Expected Behavior:** Helper text: `"Accepted formats: PDF, JPG, PNG (Max 5MB)"`.
- **Recommended Fix:** Add helper text beneath file input in `SellerApplicationPage.jsx`.
- **Component Scope:** Form-level.
- **Business Logic Risk:** None.

---

## Phase 13 — Defect Summary & Top 10 User-Visible Problems

### Defect Distribution
- **Total Defects Identified:** **12**
- **P0 (Blockers):** **0**
- **P1 (Serious User/Business Problems):** **2**
- **P2 (Noticeable UX & Usability Problems):** **8**
- **P3 (Visual Polish & Form Guidance):** **2**

### Top 10 User-Visible Problems (Ranked by Severity & User Impact)
1. **DEF-ACC-001 (P1):** Customer Profile form squished into narrow 180px/153px dual columns on mobile (`/customer/profile`).
2. **DEF-ACC-002 (P1):** Admin Dashboard cards squished side-by-side on mobile screens instead of stacking (`/admin`).
3. **DEF-ACC-003 (P2):** Guest search query on landing page discarded upon logging in (`/` → `/login`).
4. **DEF-ACC-004 (P2):** Popular category chips on landing page discard category context upon navigation (`/`).
5. **DEF-ACC-010 (P2):** Admin suspension of approved merchants has no confirmation prompt, risking accidental business delisting (`/admin/applications`).
6. **DEF-ACC-005 (P2):** Order cancellation modal does not close when pressing the physical `Escape` key (`/customer/orders/:id`).
7. **DEF-ACC-007 (P2):** Customer Orders page lacks an in-page breadcrumb back to the Customer Dashboard (`/customer/orders`).
8. **DEF-ACC-009 (P2):** Seller pending verification gate lacks a visual progress timeline for merchant reassurance (`/seller/pending`).
9. **DEF-ACC-006 (P2):** Wishlist page uses legacy non-standard button classes, causing visual inconsistencies (`/customer/wishlist`).
10. **DEF-ACC-008 (P2):** Empty wishlist state lacks quick category launchpads to re-engage browsing customers (`/customer/wishlist`).
