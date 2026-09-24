# ShopNear — Next Master Fix Plan (Post-Acceptance Audit)

**Context:** Remediation plan based on the findings documented in `SHOPNEAR_PRODUCT_ACCEPTANCE_AUDIT.md`.  
**Execution Strategy:** Non-destructive, phased UI/UX and responsive fixes.  
**Strict Safety Rules:**
- Zero changes to database schema, Supabase tables, migrations, or RPC security functions.
- Zero changes to RLS (Row Level Security) policies or auth token storage.
- Zero changes to Cash on Delivery (COD) pricing, order calculation logic, or business rules.
- Zero fake/mock data introduced.
- 100% preservation of all existing working features and route structures.

---

## 1. Group-by-Group Remediation Plan

### Group 1: Navigation Hierarchy
- **Target File:** `src/pages/customer/CustomerOrdersPage.jsx`
- **Defect Addressed:** `DEF-ACC-007`
- **Action:**
  Add a standard `.breadcrumb-bar` above the page header:
  ```jsx
  <div className="breadcrumb-bar" style={{ marginBottom: '16px' }}>
    <Link to="/customer">← Back to Dashboard</Link>
    <span style={{ margin: '0 8px', color: 'var(--text-muted)' }}>/</span>
    <span>My Orders</span>
  </div>
  ```
  Ensures consistent in-page return paths matching `/customer/products`, `/customer/compare`, and `/customer/orders/:id`.

---

### Group 2: Customer Acquisition & Search Continuity
- **Target Files:**
  - `src/pages/public/LandingPage.jsx`
  - `src/pages/auth/LoginPage.jsx`
- **Defects Addressed:** `DEF-ACC-003`, `DEF-ACC-004`
- **Action:**
  1. In `LandingPage.jsx`:
     Update hero category chips from generic `<Link to="/login">` to:
     `<Link to={`/login?category=${encodeURIComponent(cat)}`} className="chip">`.
  2. In `LoginPage.jsx`:
     Read `searchParams.get('q')` and `searchParams.get('category')`.
     When authenticating a customer, if a search query `q` exists, redirect to `/customer/products?q=${encodeURIComponent(q)}`.
     If a category exists, redirect to `/customer/products?category=${encodeURIComponent(category)}`.
     Preserves the user's explicit browsing intent seamlessly across authentication.

---

### Group 3: Customer Re-Engagement & Empty States
- **Target File:** `src/pages/customer/CustomerWishlistPage.jsx`
- **Defects Addressed:** `DEF-ACC-008`
- **Action:**
  In the empty wishlist state, add category discovery launchpad chips:
  ```jsx
  <div className="empty-state-category-chips" style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '16px', flexWrap: 'wrap' }}>
    <Link to="/customer/products?category=Electronics" className="chip">💡 Electronics</Link>
    <Link to="/customer/products?category=Groceries" className="chip">🥦 Groceries</Link>
    <Link to="/customer/products?category=Hardware" className="chip">🔧 Hardware</Link>
  </div>
  ```
  Provides instant browsing pathways instead of an abrupt dead end.

---

### Group 4: Seller Guidance & Onboarding Pipeline
- **Target File:** `src/pages/seller/SellerPendingPage.jsx`
- **Defects Addressed:** `DEF-ACC-009`
- **Action:**
  Add a visual 3-step verification progress timeline on the pending review screen:
  1. **Application Submitted** (Completed ✓)
  2. **Field & KYC Audit** (In Progress ⏳ — within 24h)
  3. **Storefront Activation** (Pending)
  Add direct WhatsApp/email support contact for merchants seeking rapid activation assistance.

---

### Group 5: Admin Governance & Operational Safety
- **Target File:** `src/pages/admin/AdminApplicationsPage.jsx`
- **Defects Addressed:** `DEF-ACC-010`
- **Action:**
  In `handleSuspend` on approved merchants, introduce an explicit confirmation guard:
  ```javascript
  const confirmed = window.confirm(
    `Are you sure you want to suspend "${profile.shop_name}"? Their products will be hidden from customer search immediately.`
  )
  if (!confirmed) return
  ```
  Eliminates the operational hazard of accidental single-click merchant takedowns.

---

### Group 6: Mobile Responsive Layouts
- **Target Files:**
  - `src/pages/customer/CustomerProfilePage.jsx`
  - `src/pages/admin/AdminDashboardOverview.jsx`
- **Defects Addressed:** `DEF-ACC-001`, `DEF-ACC-002`
- **Action:**
  1. In `CustomerProfilePage.jsx`:
     Remove inline `style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}` from `.portal-grid-two-column`.
     Allow the CSS stylesheet rule `.portal-grid-two-column` and its `@media (max-width: 900px)` query (`grid-template-columns: 1fr`) to control the layout naturally.
  2. In `AdminDashboardOverview.jsx`:
     Remove inline `style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}`.
     Use standard responsive grid styles so cards stack on narrow mobile screens.

---

### Group 7: Visual Design System Consistency
- **Target File:** `src/pages/customer/CustomerWishlistPage.jsx`
- **Defects Addressed:** `DEF-ACC-006`
- **Action:**
  Replace legacy `portal-btn portal-btn-primary` and `portal-btn portal-btn-secondary` with standard `btn btn-primary` and `btn btn-outline`.
  Harmonizes border-radius, font-size, and elevation with all other customer portal views.

---

### Group 8: Keyboard Accessibility (WCAG 2.1)
- **Target File:** `src/pages/customer/CustomerOrderDetailsPage.jsx`
- **Defects Addressed:** `DEF-ACC-005`
- **Action:**
  Attach a `keydown` event listener for `e.key === 'Escape'` when `showCancelModal` is true, dismissing the modal on Escape key press.

---

### Group 9: Brand Harmony & Theme Polish
- **Target File:** `src/App.css`
- **Defects Addressed:** `DEF-ACC-011`
- **Action:**
  Update `.seller-hero-profile-card` background from dark blue (`linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)`) to deep teal (`linear-gradient(135deg, #0f766e 0%, #115e59 100%)`), matching the platform's primary brand tokens.

---

### Group 10: Form Usability & Applicant Guidance
- **Target File:** `src/pages/auth/SellerApplicationPage.jsx`
- **Defects Addressed:** `DEF-ACC-012`
- **Action:**
  Add clear format guidance beneath the trade license upload input:
  `<span className="field-hint">Accepted formats: PDF, JPG, PNG (Max 5MB)</span>`.

---

## 2. Implementation & Verification Schedule

1. **Step 1:** Apply Mobile Responsive Layout Fixes (`DEF-ACC-001`, `DEF-ACC-002`).
2. **Step 2:** Apply Customer Search & Category Continuity (`DEF-ACC-003`, `DEF-ACC-004`).
3. **Step 3:** Apply Navigation Breadcrumbs & Empty States (`DEF-ACC-007`, `DEF-ACC-008`).
4. **Step 4:** Apply Safety Confirmations & Seller Timeline (`DEF-ACC-009`, `DEF-ACC-010`).
5. **Step 5:** Apply Accessibility & Visual Polish (`DEF-ACC-005`, `DEF-ACC-006`, `DEF-ACC-011`, `DEF-ACC-012`).
6. **Step 6:** Run Full Regression Matrix (`npm run lint`, `npm run build`, `smoke-test-production.js`, and multi-viewport Puppeteer verification).
7. **Step 7:** Review with User before staging and committing.
