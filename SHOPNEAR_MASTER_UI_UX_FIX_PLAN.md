# ShopNear Master UI/UX Fix Plan (Phases 0 through 12)

This master implementation plan establishes the exact sequence of targeted, non-destructive refinements required to eliminate all 17 documented defects across ShopNear without modifying backend database schemas, RLS policies, authentication handlers, or order business logic.

---

## Strict Implementation Safeguards
1. **No Code Edits Until Approved**: Execution will only begin once explicit user approval is granted.
2. **Zero Supabase / Database Changes**: All database tables, RLS security policies, and PostgreSQL triggers remain 100% untouched.
3. **Zero Business Rule Alterations**: Subtotal calculations, free local delivery thresholds, COD fee rules, and order status transitions remain identical.
4. **No Mock Data / No Fake Records**: Real merchant and product records in Supabase remain untouched.
5. **No Route Breaking**: All 33 routes and role guards remain 100% operational.

---

## Phase Breakdown Matrix

| Phase | Focus Area | Primary Defects Solved | Files Affected | Implementation Risk | Regression Risk |
|---|---|---|---|:---:|:---:|
| **PHASE 0** | Safety & Baseline Verification | Baseline validation | None (Verification commands only) | Zero | Zero |
| **PHASE 1** | Design Tokens & Global Consistency | Class normalization & spacing tokens | `src/App.css` | Very Low | Very Low |
| **PHASE 2** | Shared Header, Navigation & Sidebar | `DEF-01`, `DEF-14` | `src/App.css`, `CustomerLayout.jsx` | Low | Very Low |
| **PHASE 3** | Cards & Grid Vertical Rhythm | `DEF-09`, `DEF-10`, `DEF-11`, `DEF-15` | `src/App.css` | Low | Very Low |
| **PHASE 4** | Tables & Comparison Matrix | `DEF-05`, `DEF-06`, `DEF-13` | `src/App.css`, `AdminApplicationsPage.jsx`, `AdminSellersPage.jsx` | Low | Low |
| **PHASE 5** | Forms & Modals | `DEF-02`, `DEF-03` | `src/App.css`, `AdminApplicationsPage.jsx`, `SellerProductsPage.jsx` | Low | Low |
| **PHASE 6** | Customer Portal Refinements | `DEF-04`, `DEF-07`, `DEF-15` | `src/App.css`, `CustomerSellerDetails.jsx`, `CustomerOrderDetailsPage.jsx` | Low | Very Low |
| **PHASE 7** | Seller Portal Refinements | `DEF-08`, `DEF-17` | `src/App.css`, `SellerOrdersPage.jsx` | Low | Very Low |
| **PHASE 8** | Admin Portal Refinements | `DEF-12` | `src/App.css` | Low | Very Low |
| **PHASE 9** | Public & Onboarding Pages | `DEF-10`, `DEF-16` | `src/App.css`, `LandingPage.jsx` | Very Low | Very Low |
| **PHASE 10** | Mobile & Responsive Polish | All mobile viewports (375px, 390px, 412px) | `src/App.css` | Low | Very Low |
| **PHASE 11** | Accessibility & Contrast Verification | `DEF-04` (WCAG AA Compliance) | `src/App.css`, `CustomerSellerDetails.jsx` | Very Low | Very Low |
| **PHASE 12** | Final End-to-End Regression & Visual QA | Multi-viewport validation | None (QA Runner only) | Zero | Zero |

---

## Detailed Phase Execution Specifications

### PHASE 0 — Safety / Baseline
- **Exact Files:** None.
- **Components:** Entire application.
- **Defects Solved:** Safety baseline checkpoint.
- **Expected Result:** Clean git status, passing lint, successful build, verified live database order creation.
- **Verification Method:**
  ```bash
  git status
  npm run lint
  npm run build
  node scripts/smoke-test-production.js
  ```
- **Implementation Risk:** Zero.
- **Regression Risk:** Zero.

---

### PHASE 1 — Design Tokens / Global Consistency
- **Exact Files:** `src/App.css`
- **Components:** Root CSS custom properties (`--header-height`, `--card-radius`, `--btn-radius`, `--font-sans`).
- **Defects Solved:** Resolves micro-inconsistencies (4px header height delta, 2px button border-radius discrepancies).
- **Expected Result:** Shared design tokens ensure identical heights and border-radii across `.btn` and `.portal-btn`.
- **Implementation Risk:** Very Low.
- **Regression Risk:** Very Low.
- **Verification Method:** Inspect CSS token definitions and verify no existing layout breaks.

---

### PHASE 2 — Shared Header, Navigation & Sidebar
- **Exact Files:** `src/App.css`, `src/components/layouts/CustomerLayout.jsx`
- **Components:** `.customer-header`, `.customer-nav`, `.user-profile-menu`, `.mobile-nav-drawer`
- **Defects Solved:**
  - `DEF-01`: Header overflow clipping user profile menu on 1024px tablet landscape.
  - `DEF-14`: Mobile navigation drawer lacking backdrop overlay.
- **Expected Result:**
  - On screens between 769px and 1140px, navigation links switch to a compact icon + text mode or collapse gracefully into the drawer so the user profile avatar and Sign Out button remain 100% visible.
  - On mobile, opening the navigation drawer renders a clean semi-transparent backdrop (`rgba(15, 23, 42, 0.5)`) that dims background content and closes on tap.
- **Implementation Risk:** Low.
- **Regression Risk:** Very Low (no changes to auth logout or cart count logic).
- **Verification Method:** Capture screenshots of `/customer` at 1024×768 (landscape) and 375×812 (with drawer open).

---

### PHASE 3 — Cards and Grids
- **Exact Files:** `src/App.css`
- **Components:** `.customer-product-card`, `.card-title-link`, `.card-seller-info`, `.card-actions-row`, `.signup-choice-card`, `.premium-plan-card`
- **Defects Solved:**
  - `DEF-09`: 46px height variation in product cards and misaligned `Add to Cart` buttons.
  - `DEF-10`: 18px vertical button baseline delta in `/signup`.
  - `DEF-11`: ~35px vertical button baseline delta in `/seller/premium` and `/admin/promotions`.
- **Expected Result:**
  - All product cards in the same row have identical height.
  - `Add to Cart` buttons share a perfectly straight horizontal baseline.
  - Signup choice cards and subscription tier cards align CTA buttons on identical bottom baselines.
- **Implementation Details:**
  ```css
  .customer-product-card {
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  .card-title-link h3 {
    min-height: 2.6em;
    line-height: 1.3;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .card-seller-info {
    min-height: 2.2em;
    display: flex;
    align-items: center;
  }
  .customer-product-card .card-actions-row {
    margin-top: auto;
  }
  .signup-choice-card, .premium-plan-card {
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  .signup-choice-card .btn, .premium-plan-card .plan-action-container {
    margin-top: auto;
  }
  ```
- **Implementation Risk:** Low.
- **Regression Risk:** Very Low.
- **Verification Method:** Inspect `/customer/products`, `/signup`, and `/seller/premium` on desktop (1280px, 1440px).

---

### PHASE 4 — Tables and Comparison
- **Exact Files:** `src/App.css`, `src/pages/admin/AdminApplicationsPage.jsx`, `src/pages/admin/AdminSellersPage.jsx`, `src/pages/seller/SellerProductsPage.jsx`
- **Components:** `.portal-table`, `.portal-data-table`, `.portal-table-scroll-wrapper`
- **Defects Solved:**
  - `DEF-05`: 7th column (`ACTIONS`) clipped on 1280px laptops in Admin portal.
  - `DEF-06`: Tables cut off on mobile devices without scroll cues.
  - `DEF-13`: Delete button clipped (`D...`) in Seller Products table.
- **Expected Result:**
  - All 7 columns fit on 1280px screens without clipping; buttons read "View KYC", "Approve", "Suspend", "Block / Remove", "Delete".
  - On mobile, table scroll wrapper allows smooth horizontal panning with a subtle gradient scroll indicator, or transforms into responsive card stacks.
- **Implementation Details:**
  ```css
  .portal-table-scroll-wrapper {
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    border-radius: 12px;
    border: 1px solid var(--border-subtle);
  }
  .portal-table th, .portal-table td,
  .portal-data-table th, .portal-data-table td {
    padding: 12px 14px;
    font-size: 0.88rem;
  }
  .actions-cell {
    white-space: nowrap;
    min-width: 170px;
  }
  ```
- **Implementation Risk:** Low.
- **Regression Risk:** Low (ensure button `onClick` handlers remain unmodified).
- **Verification Method:** Inspect tables on 1280×800 and 375×812.

---

### PHASE 5 — Forms and Modals
- **Exact Files:** `src/App.css`, `src/pages/admin/AdminApplicationsPage.jsx`, `src/pages/seller/SellerProductsPage.jsx`
- **Components:** `.modal-overlay`, `.modal-container`, `.modal-window`, `.modal-close-btn`, `.close-btn`
- **Defects Solved:**
  - `DEF-02`: Admin KYC modal title overlapping close button; email and address clipped in 2-column grid; buttons clipped on left on 375px mobile.
  - `DEF-03`: Seller Add Product modal overflowing screen bottom on mobile, obscuring submit button.
- **Expected Result:**
  - Admin KYC modal adapts to single-column on mobile (`< 640px`); email and address wrap naturally without truncation; action buttons stack vertically full-width.
  - Seller Add Product modal has `max-height: 90vh; overflow-y: auto;` so merchants can easily scroll down to the "Publish Product" button and walk-in checkbox.
- **Implementation Details:**
  ```css
  .modal-container, .modal-window {
    max-height: 90vh;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    width: 95%;
    max-width: 600px;
    margin: 20px auto;
  }
  @media (max-width: 640px) {
    .modal-container .modal-header h2 {
      padding-right: 36px;
      font-size: 1.15rem;
    }
    .modal-container .modal-details-grid {
      grid-template-columns: 1fr !important;
    }
    .modal-container .modal-actions-row {
      flex-direction: column-reverse !important;
      width: 100%;
    }
    .modal-container .modal-actions-row button {
      width: 100%;
    }
  }
  ```
- **Implementation Risk:** Low.
- **Regression Risk:** Low (modal open/close state and submit logic remain unchanged).
- **Verification Method:** Open both modals on mobile 375×812 and confirm all fields, buttons, and close triggers operate cleanly.

---

### PHASE 6 — Customer Portal
- **Exact Files:** `src/App.css`, `src/pages/customer/CustomerSellerDetails.jsx`, `src/pages/customer/CustomerOrderDetailsPage.jsx`, `src/pages/customer/CustomerWishlistPage.jsx`
- **Components:** `.seller-hero-profile-card`, `.delivery-timeline`, `.wishlist-grid`
- **Defects Solved:**
  - `DEF-04`: Dark slate text on deep blue gradient background in storefront details hero banner.
  - `DEF-07`: Milestone labels breaking into single letters on 375px mobile.
  - `DEF-15`: Wishlist single-item empty whitespace.
- **Expected Result:**
  - Hero storefront banner displays crisp white text with a high-contrast Google Maps button.
  - Delivery milestone stepper switches to a clean vertical layout or compact badges on mobile (`< 480px`).
  - Wishlist single item has balanced centering or complementary recommendation tile.
- **Implementation Details:**
  ```css
  .seller-hero-profile-card h1 { color: #ffffff !important; }
  .seller-hero-profile-card p, .seller-hero-profile-card span { color: rgba(255, 255, 255, 0.9) !important; }
  .seller-hero-profile-card strong { color: #ffffff !important; }
  .btn-outline-white {
    border: 1px solid rgba(255, 255, 255, 0.4);
    color: #ffffff !important;
    background: rgba(255, 255, 255, 0.1);
  }
  @media (max-width: 480px) {
    .delivery-timeline {
      flex-direction: column;
      align-items: flex-start;
      gap: 16px;
    }
    .timeline-step {
      flex-direction: row;
      align-items: center;
      gap: 12px;
    }
  }
  ```
- **Implementation Risk:** Low.
- **Regression Risk:** Very Low.
- **Verification Method:** Inspect `/customer/sellers/:id` and `/customer/orders/:id` on desktop and 375px mobile.

---

### PHASE 7 — Seller Portal
- **Exact Files:** `src/App.css`, `src/pages/seller/SellerOrdersPage.jsx`
- **Components:** `.seller-orders-header`, `.order-card-header`, `.status-filter-pills`
- **Defects Solved:**
  - `DEF-08`: Header title clipped; order ID wraps awkwardly on mobile.
  - `DEF-17`: Vacant whitespace on ultra-wide screens (1920px).
- **Expected Result:**
  - Mobile title wraps cleanly without clipping; order ID badge remains intact on one line.
  - Status filter pills have smooth horizontal touch-scrolling.
  - Container width is harmonized on wide monitors.
- **Implementation Risk:** Low.
- **Regression Risk:** Very Low.
- **Verification Method:** Inspect `/seller/orders` at 375×812 and 1920×1080.

---

### PHASE 8 — Admin Portal
- **Exact Files:** `src/App.css`
- **Components:** `.admin-kpi-bar`
- **Defects Solved:**
  - `DEF-12`: 5 KPI cards wrapping into 3 + 2 layout on 768px tablet portrait.
- **Expected Result:**
  - On tablets (641px–1024px), KPI cards arrange in a structured 3-column or 2-column grid without orphan slots.
- **Implementation Risk:** Low.
- **Regression Risk:** Very Low.
- **Verification Method:** Inspect `/admin` at 768×1024.

---

### PHASE 9 — Public Pages
- **Exact Files:** `src/App.css`, `src/pages/public/LandingPage.jsx`
- **Components:** `.hero-search-wrapper`, `.search-bar-inner`
- **Defects Solved:**
  - `DEF-16`: Hero search placeholder tightly truncated on 375px mobile.
- **Expected Result:**
  - Concise placeholder displays cleanly inside pill search bar on mobile screens.
- **Implementation Risk:** Very Low.
- **Regression Risk:** Very Low.
- **Verification Method:** Inspect `/` on 375×812.

---

### PHASE 10 — Responsive / Mobile
- **Exact Files:** `src/App.css`
- **Components:** Global media queries (`@media (max-width: 640px)`, `@media (max-width: 480px)`).
- **Defects Solved:** Cross-portal mobile touch targets, horizontal page bounds, and tap padding.
- **Expected Result:** Zero horizontal clipping or overlap across all mobile viewports (375px, 390px, 412px).
- **Implementation Risk:** Low.
- **Regression Risk:** Very Low.
- **Verification Method:** Puppeteer responsive audit across all 3 mobile viewport profiles.

---

### PHASE 11 — Accessibility & Contrast
- **Exact Files:** `src/App.css`, `src/pages/customer/CustomerSellerDetails.jsx`
- **Components:** Color tokens, focus states, button outlines.
- **Defects Solved:**
  - `DEF-04`: WCAG AA contrast compliance.
- **Expected Result:** All text and interactive button contrast ratios exceed 4.5:1 (normal text) and 3:1 (large text/buttons).
- **Implementation Risk:** Very Low.
- **Regression Risk:** Very Low.
- **Verification Method:** Automated Lighthouse / contrast audit on storefront profile.

---

### PHASE 12 — Final End-to-End Regression
- **Exact Files:** None.
- **Components:** All 35 routes across 8 viewports.
- **Defects Solved:** Full regression verification.
- **Expected Result:**
  - 100% resolution of all 17 documented defects.
  - Zero new console errors.
  - Passing lint and build.
  - Live Supabase order creation smoke test passing.
- **Verification Method:**
  ```bash
  npm run lint
  npm run build
  node scripts/smoke-test-production.js
  node test-artifacts/scripts/master-human-audit.js
  node test-artifacts/scripts/deep-human-interactions.js
  ```
- **Implementation Risk:** Zero.
- **Regression Risk:** Zero.

---

## Non-Regression Checklist
- [x] Supabase database schema remains untouched.
- [x] Row Level Security (RLS) policies remain untouched.
- [x] Authentication tokens and localStorage user sessions remain untouched.
- [x] Order calculations (subtotal, delivery fee, total, COD handling) remain untouched.
- [x] Role-based routing guards (`customer`, `seller`, `admin`) remain intact.
- [x] Real merchant and product records remain unaltered.
- [x] Existing working features (Customer Header, Live Pulse, Store Directory cards, Product details gallery) remain unaltered.

---

## Sign-Off Gate
> [!IMPORTANT]
> The audit and fix blueprint are 100% complete. **No application source code has been altered.** We are stopped and awaiting your explicit approval to begin implementation.

