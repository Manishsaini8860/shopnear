# ShopNear Master Product Fix Plan

**Implementation Strategy:** Phased, zero-downtime, non-destructive UI/UX and accessibility refinements.  
**Strict Safety Guarantees:**
- No changes to Supabase schema, tables, or database migrations.
- No changes to RLS (Row Level Security) policies or RPC security functions.
- No changes to authentication architecture or token persistence.
- No changes to Cash on Delivery (COD) order business rules or calculation logic.
- No introduction of mock or hardcoded demo data.
- 100% preservation of all existing routes and functionality.

---

## Group-by-Group Execution Plan

### Group A: Public Portal Anchor Navigation
- **Target File:** `src/components/layouts/PublicLayout.jsx`
- **Defects Addressed:** `DEF-003`
- **Action:**
  Change anchor `href="#how-it-works"` to `href="/#how-it-works"` and `href="#compare-showcase"` to `href="/#compare-showcase"` so that when visitors are on sub-pages like `/about`, clicking these header links reliably routes them back to the landing page anchor sections.

---

### Group B: Customer Portal Global Navigation & Mobile Drawer
- **Target File:** `src/components/layouts/CustomerLayout.jsx`
- **Defects Addressed:** `DEF-001`, `DEF-002`, `DEF-011`
- **Action:**
  1. Add `<NavLink to="/customer" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Dashboard</NavLink>` as the first item in `.customer-nav`.
  2. Add `<NavLink to="/customer" end className="mobile-nav-link" onClick={() => setMenuOpen(false)}>🏠 Customer Dashboard</NavLink>` at the top of the mobile drawer links.
  3. Standardize cart button label to `🛒 Cart (${cartCount})` for consistent terminology.

---

### Group C: Customer Product Details Wishlist Action
- **Target File:** `src/pages/customer/CustomerProductDetails.jsx`
- **Defects Addressed:** `DEF-005`
- **Action:**
  1. Read wishlist status using `dataService.isInWishlist(product.id)`.
  2. Add a Wishlist toggle button inside `.details-secondary-actions` allowing customers to save/unsave items directly from the product details view.
  3. Show temporary confirmation feedback toast on toggle.

---

### Group D: Customer Compare Matrix Breadcrumb Bar
- **Target File:** `src/pages/customer/CustomerComparePage.jsx`
- **Defects Addressed:** `DEF-004`
- **Action:**
  Add a standard `.breadcrumb-bar` directly above `.compare-page-header`:
  `<Link to="/customer/products">← Back to Products Catalog</Link>`
  ensuring clear contextual continuity back to product exploration.

---

### Group E: Customer Cart Flow "Continue Shopping" CTA
- **Target File:** `src/pages/customer/CustomerCartPage.jsx`
- **Defects Addressed:** `DEF-006`
- **Action:**
  Add a secondary action button `<Link to="/customer/products" className="btn btn-outline" style={{ width: '100%', marginTop: '10px', textAlign: 'center' }}>← Continue Shopping</Link>` in the summary card below the primary "Proceed to Checkout" button.

---

### Group F: Customer Store Directory Category Filters
- **Target File:** `src/pages/customer/CustomerSellersPage.jsx`
- **Defects Addressed:** `DEF-007`
- **Action:**
  1. Dynamically compute unique store categories from `sellers` array: `['All Stores', ...new Set(sellers.map(s => s.category).filter(Boolean))]`.
  2. Maintain a `selectedCategory` state.
  3. Render category filter pills (`.catalog-chip`) beneath the search bar.
  4. Filter store list by both search text and selected category.

---

### Group G: Seller Portal Mobile Sidebar Backdrop & Tap Dismiss
- **Target File:** `src/components/layouts/SellerLayout.jsx`
- **Defects Addressed:** `DEF-008`
- **Action:**
  1. Conditionally render `{sidebarOpen && <div className="portal-sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}` when the drawer is open.
  2. Ensure drawer closes on any navigation click.

---

### Group H: Admin Portal Mobile Sidebar Backdrop & Tap Dismiss
- **Target File:** `src/components/layouts/AdminLayout.jsx`
- **Defects Addressed:** `DEF-009`
- **Action:**
  1. Conditionally render `{sidebarOpen && <div className="portal-sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}` when the drawer is open.
  2. Ensure drawer closes on any navigation click.

---

### Group I: Modal Dialog Accessibility with Escape Key Handlers
- **Target Files:**
  - `src/pages/admin/AdminApplicationsPage.jsx`
  - `src/pages/seller/SellerProductsPage.jsx`
- **Defects Addressed:** `DEF-010`
- **Action:**
  Add `useEffect` hooks in both components that listen for `keydown` events with `e.key === 'Escape'` when any modal is open (`activeModal`, `showAddModal`, etc.) to trigger modal dismissal cleanly.

---

### Group J: Portal Backdrop CSS & Visual Polish
- **Target File:** `src/App.css`
- **Defects Addressed:** `DEF-008`, `DEF-009`, styling support for Groups A-I
- **Action:**
  Add `.portal-sidebar-backdrop` styles:
  ```css
  .portal-sidebar-backdrop {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(15, 23, 42, 0.45);
    backdrop-filter: blur(2px);
    z-index: 1040;
    transition: opacity 0.2s ease;
  }
  ```
  Ensure mobile sidebars have `z-index: 1050` when open to sit atop the backdrop.

---

### Group K: Verification, Smoke Testing & Visual QA
- **Actions:**
  1. Run `npm run lint` and `npm run build` to verify clean production compile.
  2. Run `node scripts/smoke-test-production.js` to ensure live Supabase order flow, cart calculations, and COD checkouts remain 100% operational.
  3. Re-run `node scripts/deep-product-inspection.js` to verify all 11 defects are fully resolved.
  4. Inspect mobile and desktop viewports on live preview.

---

### Group L: Final Implementation Report & Git Commit / Push
- **Actions:**
  1. Generate `SHOPNEAR_MASTER_PRODUCT_IMPLEMENTATION_REPORT.md` documenting all code changes and before/after verification evidence.
  2. Stage modified files (`git add src/ scripts/ *.md`).
  3. Commit: `git commit -m "feat: complete master product UX and quality pass"`.
  4. Push: `git push origin main`.
  5. Validate `git status` clean and remote synchronized.
