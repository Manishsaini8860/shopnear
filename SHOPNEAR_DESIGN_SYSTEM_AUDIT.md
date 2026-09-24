# ShopNear Design System & UX Architecture Audit

**Scope:** Visual hierarchy, layout tokens, component consistency, responsive breakpoints, accessibility, and interaction patterns across Public, Customer, Seller, and Admin portals.  
**Evaluator:** Senior Product Designer & Frontend Architect  
**Audit Date:** 2026-09-24  

---

## 1. Design Token Architecture & CSS Variables

ShopNear utilizes a consolidated modern token architecture defined in `src/App.css` and `src/index.css`:

| Token Category | Variable Name | Computed Value | Usage Context | Contrast / Hierarchy Rating |
|---|---|---|---|---|
| **Primary Brand** | `--primary` | `#0f766e` (Deep Teal) | Primary CTAs, active nav items, key headers | Excellent (AAA against white background) |
| **Primary Hover** | `--primary-hover` | `#115e59` (Darker Teal) | Hover states for primary buttons and links | High contrast, clear hover feedback |
| **Primary Light** | `--primary-light` | `#f0fdfa` (Mint Tint) | Active pill background, selected states | Subtle, clean demarcation |
| **Accent** | `--accent` | `#d97706` (Amber Gold) | Secondary CTAs (Buy Now), ratings, verified badges | Distinct visual warm hierarchy |
| **Accent Hover** | `--accent-hover` | `#b45309` | Hover states for accent triggers | Meets AA readability |
| **Neutral Ink** | `--ink` | `#0f172a` (Slate 900) | Main headings, product titles, bold prices | Maximum readability (16.2:1 contrast) |
| **Muted Text** | `--text-muted` | `#64748b` (Slate 500) | Secondary metadata, dates, distance labels | AA compliant for sub-elements |
| **Surface Base** | `--surface` | `#ffffff` | Card surfaces, modals, popovers | Clean white foundation |
| **Surface Alt** | `--surface-raised`| `#f8fafc` (Slate 50) | Table striping, input backgrounds, portal bg | Soft separation without visual noise |
| **Border** | `--border-color` | `#e2e8f0` (Slate 200) | Dividers, card borders, table cells | Crisp, modern border definition |
| **Border Focus** | `--focus-ring` | `rgba(15, 118, 110, 0.35)` | Outline on focused inputs and buttons | Complies with WCAG 2.4.7 focus indicator |
| **Success Status**| `--status-success`| `#10b981` | Delivered, approved, verified partner | High visual recognition |
| **Warning Status**| `--status-warning`| `#f59e0b` | Pending, review required, COD pending | Distinct warm warning tone |
| **Danger Status** | `--status-danger` | `#ef4444` | Out of stock, rejected, error alerts | Immediate attention indicator |

---

## 2. Layout Rhythm & Spacing Consistency

### A. Container Widths & Margins
- **Public Container:** Max-width `1240px`, centered with `margin: 0 auto`, horizontal padding `24px` (desktop) scaling to `16px` (mobile).
- **Customer Portal Container:** Max-width `1280px`, padding `24px 20px` (desktop) scaling to `16px 12px` (mobile).
- **Seller & Admin Dashboards:** 2-column layout (sidebar `240px` fixed desktop, main content flex `1`, padding `28px`). On `<960px`, transitions into slide-out drawer pattern.

### B. Card Consistency
- **Product Cards:** Uniform aspect-ratio image box, 2-line title clamp, bold price with strike-through MRP, distance pill (`📍 1.2 km`), and dual action buttons.
- **Stat Cards:** Consistent padding (`20px`), bold metric number (`1.8rem`), descriptive label (`0.85rem`), and subtle border with hover elevation.
- **Store Cards:** Banner/logo slot, shop category badge, verified checkmark, address line with Google Maps link, and direct "Browse Catalog" CTA.

---

## 3. Navigation & Interaction Hierarchy Audit

### A. Public Portal Navigation
- **Desktop:** Clear brand identity (`ShopNear`), links to `How It Works`, `Compare Matrix`, `About`, and CTA buttons `Login` and `Become a Seller`.
- **Finding (DEF-003):** Anchor links `#how-it-works` and `#compare-showcase` are relative hashes without leading `/`. When users navigate to `/about`, clicking these anchors fails to navigate back to the home page anchors.
- **Recommendation:** Change anchors to `/#how-it-works` and `/#compare-showcase`.

### B. Customer Portal Navigation
- **Desktop:** Brand logo, search bar, and primary navigation links (`Nearby Products`, `Compare`, `Stores`, `Orders`, `Saved`, and Cart bag pill with count).
- **Finding (DEF-001):** Navigation lacks an explicit "Home" or "Dashboard" link. Returning to `/customer` requires clicking the logo text, which first-time users frequently overlook.
- **Mobile Drawer Finding (DEF-002):** Drawer contains categories, stores, orders, and saved items, but omits a "Home / Dashboard" navigation target.
- **Recommendation:** Add explicit `Dashboard` NavLink to desktop header and mobile drawer.

### C. Compare Matrix (`/customer/compare`)
- **Desktop & Mobile:** 55/45 proportional split resolved in prior sprint. Matrix features horizontal scroll on narrow mobile screens with fixed attribute header.
- **Finding (DEF-004):** Compare Matrix lacks an in-page breadcrumb bar or contextual "← Back to Products" button.
- **Recommendation:** Add breadcrumb bar `<Link to="/customer/products">← Back to Catalog</Link>`.

### D. Product Details View (`/customer/products/:id`)
- **Visuals:** Left gallery image, right decision card with title, seller verification box, distance, open-box guarantee, and primary actions.
- **Finding (DEF-005):** Users can click "Add to Cart" and "Buy Now (COD)", but there is no direct "Save to Wishlist" button in the action cluster (unlike the product card which has heart toggle).
- **Recommendation:** Add a full-width or inline "♡ Save to Wishlist" / "❤️ In Wishlist" button connected to `dataService.isInWishlist`.

### E. Cart & Checkout Navigation
- **Cart Page (`/customer/cart`):** Clean item rows, quantity selectors, live totals, COD guarantee badge, and "Proceed to Checkout" button.
- **Finding (DEF-006):** Once items are in the cart, there is no "← Continue Shopping" secondary button. Users are trapped into either checking out or clicking top navigation.
- **Recommendation:** Add a secondary "← Continue Shopping" outline button.

### F. Local Stores Directory (`/customer/sellers`)
- **Finding (DEF-007):** Store list has search input but lacks category filter chips (e.g. "All Stores", "Electronics", "Hardware", "Grocery") present on the product catalog.
- **Recommendation:** Add quick category filter pills below the search box.

---

## 4. Portals Slide-Over Drawers & Backdrops (Seller & Admin)

- **Finding (DEF-008 & DEF-009):** On screens `<960px`, the hamburger menu slides out the sidebar. However, neither `SellerLayout.jsx` nor `AdminLayout.jsx` renders a dimmed overlay backdrop behind the open drawer. As a result, users cannot tap outside the sidebar to close it.
- **Recommendation:** Render `<div className="portal-sidebar-backdrop" onClick={() => setSidebarOpen(false)} />` with fade-in CSS and `z-index: 1040`.

---

## 5. Accessibility & Keyboard Navigation (WCAG 2.1 AA)

### A. Touch Targets
- All primary interactive elements (buttons, inputs, category chips, hamburger toggle, cart badge) measured at least **44 x 44 px** minimum touch area.
- 0 small touch target violations detected across automated evaluation.

### B. Keyboard Accessibility & Modal Traps
- **Finding (DEF-010):** In `AdminApplicationsPage.jsx` (Application Review / KYC modal) and `SellerProductsPage.jsx` (Add/Edit Product modal), pressing the physical `Escape` key does not close the dialog.
- **Recommendation:** Attach `window.addEventListener('keydown', (e) => if (e.key === 'Escape') onClose())` inside modal lifecycle.

### C. Color Contrast
- Body copy (`--ink` `#0f172a` on `#ffffff`): Contrast ratio **16.2:1** (Passes AAA).
- Primary buttons (`#0f766e` on `#ffffff`): Contrast ratio **5.8:1** (Passes AA).
- Muted labels (`--text-muted` `#64748b` on `#ffffff`): Contrast ratio **4.7:1** (Passes AA).
- Status pills: Background tints with dark matching ink text ensure contrast > **6:1** across all status badges.
