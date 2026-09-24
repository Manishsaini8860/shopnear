# ShopNear Master Product Defect Register

**Status:** Confirmed & Prioritized Baseline  
**Evaluation Methodology:** Headless Chromium deep inspection + Human UX walkthrough across 31 routes & 7 viewports.  
**Baseline Date:** 2026-09-24  

---

## Executive Defect Summary

| Severity | Count | Primary Impact |
|---|---|---|
| **P0 (Blocker / Crash / Overlap)** | **0** | No critical functional failures or horizontal page overflows |
| **P1 (High / Core Information Architecture)** | **2** | Return to dashboard missing from desktop & mobile navigation |
| **P2 (Medium / Usability & Accessibility)** | **8** | Anchors on sub-pages, missing wishlist in details, escape key on modals, backdrops on mobile drawers, continue shopping CTA, store filter chips |
| **P3 (Low / Polish & Consistency)** | **1** | Inconsistent cart vs bag terminology |
| **Total Defects** | **11** | All 11 defects are fully remediated in this product release |

---

## Detailed Defect Catalog

### DEF-001 (P1 - Customer Portal): Missing Explicit "Dashboard / Home" Link in Customer Navigation
- **Portal & Route:** Customer Portal (`/customer/*`)
- **Component File:** `src/components/layouts/CustomerLayout.jsx`
- **Severity:** P1 (Core Information Architecture)
- **Problem:**
  In the desktop navigation bar, the links are: `Nearby Products`, `Compare`, `Stores`, `Orders`, `Saved`. There is no link labeled `Home` or `Dashboard`. A customer on `/customer/products`, `/customer/compare`, or `/customer/orders` who wants to return to the dashboard hub must guess that the `ShopNear` logo is clickable.
- **Real-User Impact:**
  Non-technical users or first-time shoppers become disoriented and struggle to navigate back to their dashboard, recent order status cards, or quick category launchpads.
- **Root Cause:**
  `<nav className="customer-nav">` in `CustomerLayout.jsx` omits `<NavLink to="/customer" end>` in its link cluster.
- **Fix:**
  Add a primary `<NavLink to="/customer" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Dashboard</NavLink>` at the start of the customer navigation list.

---

### DEF-002 (P1 - Customer Portal): Mobile Drawer Navigation Lacks "Dashboard / Home" Entry
- **Portal & Route:** Customer Portal (`/customer/*` mobile viewports <= 960px)
- **Component File:** `src/components/layouts/CustomerLayout.jsx`
- **Severity:** P1 (Core Information Architecture)
- **Problem:**
  The slide-out drawer on mobile screens contains `Nearby Products`, `Compare Shops`, `Local Stores`, `My Orders`, `Saved Wishlist`, `Profile & Address Book`, but has no `Dashboard` or `Home` entry.
- **Real-User Impact:**
  Mobile users have no button inside the hamburger drawer to return to the Customer Dashboard.
- **Root Cause:**
  `.mobile-nav-links` in `CustomerLayout.jsx` omits the `/customer` dashboard route.
- **Fix:**
  Add `<NavLink to="/customer" end className="mobile-nav-link" onClick={() => setMenuOpen(false)}>🏠 Customer Dashboard</NavLink>` at the top of `.mobile-nav-links`.

---

### DEF-003 (P2 - Public Portal): Broken Anchor Links on Sub-Pages (`#how-it-works`, `#compare-showcase`)
- **Portal & Route:** Public Portal (`/about`, `/login`, `/signup`, `/apply-seller`)
- **Component File:** `src/components/layouts/PublicLayout.jsx`
- **Severity:** P2 (Usability & Navigation)
- **Problem:**
  Public header contains anchor links:
  `<a href="#how-it-works">How It Works</a>` and `<a href="#compare-showcase">Compare Matrix</a>`.
  These relative hash fragments only exist on the root landing page (`/`). When clicked from `/about` or other sub-pages, the browser attempts to scroll to an element with that ID on `/about` (which doesn't exist), resulting in a dead click.
- **Real-User Impact:**
  Users exploring the About page who click "How It Works" receive no feedback or navigation.
- **Root Cause:**
  Hrefs lack the leading slash (`/#how-it-works` and `/#compare-showcase`).
- **Fix:**
  Update hrefs to `/#how-it-works` and `/#compare-showcase` so React Router and the browser navigate back to the landing page anchor from any route.

---

### DEF-004 (P2 - Customer Portal): Compare Matrix Missing Contextual Return Breadcrumb
- **Portal & Route:** Customer Portal (`/customer/compare`)
- **Component File:** `src/pages/customer/CustomerComparePage.jsx`
- **Severity:** P2 (Usability & Flow)
- **Problem:**
  The comparison matrix displays side-by-side merchant prices and specifications. However, there is no contextual breadcrumb bar or "← Back to Catalog" button at the top of the page.
- **Real-User Impact:**
  Users who arrived from a specific product or category must scroll up and click global navigation rather than continuing their contextual shopping session.
- **Root Cause:**
  `CustomerComparePage.jsx` directly renders `.compare-page-header` without a `.breadcrumb-bar`.
- **Fix:**
  Add a standard `.breadcrumb-bar` with `<Link to="/customer/products">← Back to Products Catalog</Link>` above the page header.

---

### DEF-005 (P2 - Customer Portal): Product Details View Lacks Wishlist Toggle Action
- **Portal & Route:** Customer Portal (`/customer/products/:id`)
- **Component File:** `src/pages/customer/CustomerProductDetails.jsx`
- **Severity:** P2 (E-Commerce Feature Parity)
- **Problem:**
  On the product catalog grid (`/customer/products`), users can toggle items into their Wishlist with a heart button. However, on the dedicated product details page (`/customer/products/:id`), the action buttons only include "Add to Cart 🛒", "Buy Now (COD) ⚡", and "Compare with Nearby Sellers ⚖️". There is no button to save or unsave the item to the Wishlist.
- **Real-User Impact:**
  Shoppers who inspect product specifications and reviews cannot bookmark the product for later without navigating back to the catalog.
- **Root Cause:**
  `CustomerProductDetails.jsx` does not include a Wishlist button or wire up `dataService.isInWishlist`.
- **Fix:**
  Add a "♡ Save to Wishlist" / "❤️ Saved in Wishlist" toggle button in `.details-secondary-actions` using `dataService.isInWishlist(product.id)`, `dataService.addToWishlist`, and `dataService.removeFromWishlist`.

---

### DEF-006 (P2 - Customer Portal): Cart Page Lacks "Continue Shopping" CTA When Populated
- **Portal & Route:** Customer Portal (`/customer/cart`)
- **Component File:** `src/pages/customer/CustomerCartPage.jsx`
- **Severity:** P2 (E-Commerce Usability)
- **Problem:**
  When the cart is empty, a "Continue Shopping" button is displayed. However, once the cart has items, the summary card only provides "Proceed to Checkout →". There is no secondary "← Continue Shopping" button.
- **Real-User Impact:**
  Shoppers who add an item and want to browse more local products before checking out feel pressured or have to look for top navigation links.
- **Root Cause:**
  `CustomerCartPage.jsx` order summary block only has the primary checkout button.
- **Fix:**
  Add `<Link to="/customer/products" className="btn btn-outline" style={{ width: '100%', marginTop: '10px' }}>← Continue Shopping</Link>` directly below the checkout button.

---

### DEF-007 (P2 - Customer Portal): Local Stores Directory Lacks Category Quick-Filter Chips
- **Portal & Route:** Customer Portal (`/customer/sellers`)
- **Component File:** `src/pages/customer/CustomerSellersPage.jsx`
- **Severity:** P2 (Discoverability & Filtering)
- **Problem:**
  `/customer/sellers` provides a text search input, but unlike the products catalog, it does not provide category filter chips (e.g. "All Stores", "Electronics", "Hardware", "Grocery").
- **Real-User Impact:**
  Customers browsing neighborhood merchants must manually type search terms instead of tapping quick category pills to see only electronics shops or hardware stores.
- **Root Cause:**
  `CustomerSellersPage.jsx` only filters by text query without a category selection state.
- **Fix:**
  Extract unique seller categories dynamically and render horizontal filter chips (`.catalog-chip`) above the store cards.

---

### DEF-008 (P2 - Seller Portal): Mobile Sidebar Lacks Dimmed Backdrop Overlay
- **Portal & Route:** Seller Portal (`/seller/*` viewports <= 960px)
- **Component File:** `src/components/layouts/SellerLayout.jsx`
- **Severity:** P2 (Mobile UX & Interaction Pattern)
- **Problem:**
  When the mobile hamburger toggle is tapped, the sidebar opens (`.sidebar-open`), sliding over the main dashboard. However, there is no dimmed overlay backdrop behind it.
- **Real-User Impact:**
  Users cannot dismiss the drawer by tapping outside on the dimmed area; they must tap the hamburger toggle or a link.
- **Root Cause:**
  `SellerLayout.jsx` renders `<aside className="seller-sidebar ...">` without a sibling backdrop element.
- **Fix:**
  Add `{sidebarOpen && <div className="portal-sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}` and appropriate CSS.

---

### DEF-009 (P2 - Admin Portal): Mobile Sidebar Lacks Dimmed Backdrop Overlay
- **Portal & Route:** Admin Portal (`/admin/*` viewports <= 960px)
- **Component File:** `src/components/layouts/AdminLayout.jsx`
- **Severity:** P2 (Mobile UX & Interaction Pattern)
- **Problem:**
  Similar to the seller portal, the admin portal mobile drawer slides out over the main view without a dimmed backdrop overlay to close on outside tap.
- **Real-User Impact:**
  Inconvenient dismissal on tablets and mobile screens.
- **Root Cause:**
  `AdminLayout.jsx` renders `<aside className="admin-sidebar ...">` without a backdrop element.
- **Fix:**
  Add `{sidebarOpen && <div className="portal-sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}` and appropriate CSS.

---

### DEF-010 (P2 - Accessibility): Admin & Seller Modal Dialogs Do Not Close on `Escape` Key Press
- **Portal & Route:** Admin Applications (`/admin/applications`) & Seller Products (`/seller/products`)
- **Component Files:** `src/pages/admin/AdminApplicationsPage.jsx`, `src/pages/seller/SellerProductsPage.jsx`
- **Severity:** P2 (Keyboard Accessibility & WCAG 2.1)
- **Problem:**
  When the KYC inspection modal in Admin Applications or the Add/Edit Product modal in Seller Products is open, pressing the physical keyboard `Escape` key does nothing. The user must use the mouse to click the close button or modal backdrop.
- **Real-User Impact:**
  Violates standard desktop keyboard navigation expectations (WCAG 2.1 Success Criterion 2.1.2 No Keyboard Trap / 2.1.1 Keyboard Accessible).
- **Root Cause:**
  Modals lack an `useEffect` listening for `e.key === 'Escape'`.
- **Fix:**
  Attach a `keydown` listener to `window` inside active modal states to invoke the dismiss handler when `Escape` is pressed.

---

### DEF-011 (P3 - Polish): Inconsistent Cart vs Bag Terminology Across Portals
- **Portal & Route:** Global Navigation & Buttons
- **Component Files:** `src/components/layouts/CustomerLayout.jsx`, `src/pages/customer/CustomerCartPage.jsx`
- **Severity:** P3 (Microcopy Consistency)
- **Problem:**
  Navbar displays `Bag (N)` while the page title says `Shopping Cart` and buttons say `Add to Cart`.
- **Real-User Impact:**
  Slight terminology variation between "Cart" and "Bag" throughout customer flows.
- **Root Cause:**
  Header uses `Bag (${cartCount})` whereas pages and buttons use `Cart`.
- **Fix:**
  Standardize header badge to `Cart (${cartCount})` to match `Shopping Cart`, `Add to Cart`, and `Back to Cart`.
