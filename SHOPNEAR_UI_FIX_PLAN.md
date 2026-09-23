# ShopNear UI/UX Master Fix Plan (Phase-by-Phase Senior Implementation Plan)

This implementation plan outlines the exact, step-by-step strategy for executing the visual and UX polish items identified in `SHOPNEAR_REAL_USER_AUDIT.md` and `SHOPNEAR_UI_ISSUE_REGISTER.md`.

---

## Safety Commitments & Non-Negotiable Constraints
1. **Zero Database / Schema Changes**: No modifications to Supabase database tables, columns, indexes, or relationships.
2. **Zero Security / RLS Changes**: No alterations to Row Level Security policies or authentication triggers.
3. **Zero Business Logic Regressions**: No changes to cart calculations, order totals, COD processing, seller verification states, or inventory tracking.
4. **Zero Route Breakage**: All 33 routes and role-based guards must remain 100% operational.
5. **No Mock Data / No Fake Content**: Real database data and merchant records must be preserved.
6. **Execution Protocol**: This plan will ONLY be executed after explicit user review and approval.

---

## Phase 0: Baseline Verification & Safety Safeguards
- **Objective**: Ensure the current working tree is clean and baseline regression tests pass prior to making any code adjustments.
- **Affected Files**: None (Read-only check).
- **Verification Commands**:
  ```bash
  git status
  npm run lint
  npm run build
  node scripts/smoke-test-production.js
  ```
- **Success Criteria**:
  - `git status` confirms no unexpected file modifications.
  - `npm run lint` passes with 0 errors.
  - `npm run build` succeeds cleanly.
  - Smoke test creates order `SN-...` in Supabase without failures.

---

## Phase 1: High-Contrast & Typography Fixes (P1 Accessibility)
- **Objective**: Fix the dark-on-dark contrast failure on the storefront details hero banner (`/customer/sellers/:id`).
- **Target Issues**: `UI-CUST-CTR-001`.
- **Affected Files**:
  - `src/pages/customer/CustomerSellerDetails.jsx`
  - `src/App.css`
- **Component**: `.seller-hero-profile-card`
- **Implementation Details**:
  1. In `src/App.css`, add explicit white/light text styling inside `.seller-hero-profile-card`:
     ```css
     .seller-hero-profile-card h1 {
       color: #ffffff !important;
     }
     .seller-hero-profile-card p,
     .seller-hero-profile-card span {
       color: rgba(255, 255, 255, 0.9) !important;
     }
     .seller-hero-profile-card strong {
       color: #ffffff !important;
     }
     ```
  2. In `CustomerSellerDetails.jsx`, remove conflicting inline styles `color: var(--text-secondary)` on paragraphs.
  3. Replace the `.btn-ghost` class on the "Open in Google Maps" link with a high-contrast `.btn-outline-light` class:
     ```css
     .btn-outline-light {
       border: 1px solid rgba(255, 255, 255, 0.4);
       color: #ffffff;
       background: rgba(255, 255, 255, 0.1);
     }
     .btn-outline-light:hover {
       background: rgba(255, 255, 255, 0.2);
       color: #ffffff;
     }
     ```
- **Regression Risk**: Very Low.
- **Verification**: Inspect `/customer/sellers/:id` on desktop 1280px and mobile 375px; confirm address, proprietor, and Google Maps button have high contrast (WCAG AA ratio > 7:1).

---

## Phase 2: Admin & Seller Data Tables Responsiveness (P1 Clipping & Mobile Cut-Off)
- **Objective**: Eliminate clipping of the `ACTIONS` column on 1280px laptops and enable smooth mobile scrolling or responsive card transformations for wide tables.
- **Target Issues**: `UI-ADM-TBL-001`, `UI-ADM-TBL-002`, `UI-SEL-TBL-001`, `UI-MOB-TBL-001`.
- **Affected Files**:
  - `src/App.css`
  - `src/pages/admin/AdminApplicationsPage.jsx`
  - `src/pages/admin/AdminSellersPage.jsx`
  - `src/pages/seller/SellerProductsPage.jsx`
- **Components**: `.portal-table`, `.portal-data-table`, `.table-responsive`
- **Implementation Details**:
  1. Add responsive horizontal scroll wrapper with smooth WebKit momentum:
     ```css
     .portal-table-scroll-wrapper {
       width: 100%;
       overflow-x: auto;
       -webkit-overflow-scrolling: touch;
       border-radius: 12px;
       border: 1px solid var(--border-subtle);
       background: var(--bg-card);
       box-shadow: var(--shadow-sm);
     }
     ```
  2. Compact table cell padding across admin tables:
     ```css
     .portal-table th,
     .portal-table td {
       padding: 12px 14px; /* Reduced from 16px 20px */
       font-size: 0.88rem;
     }
     ```
  3. Ensure `ACTIONS` column header has sufficient min-width (`160px`–`180px`) and buttons use compact horizontal flex:
     ```css
     .portal-table .actions-cell {
       white-space: nowrap;
       display: flex;
       gap: 6px;
       align-items: center;
     }
     ```
  4. On mobile (`@media (max-width: 640px)`), add visual horizontal scroll cue (subtle right gradient fade) or transform table rows into card view for applications queue.
- **Regression Risk**: Low.
- **Verification**: Inspect `/admin/applications`, `/admin/sellers`, and `/seller/products` at 1280×800 and 375×812; verify `ACTIONS` column buttons ("View KYC", "Approve", "Suspend", "Delete") are fully legible without truncation.

---

## Phase 3: Mobile Milestone Stepper & Header Optimization (P1 Mobile Polish)
- **Objective**: Fix awkward single-letter word breaks in the customer order milestone stepper and prevent header clipping on mobile.
- **Target Issues**: `UI-CUST-STP-001`, `UI-SEL-ORD-001`.
- **Affected Files**:
  - `src/App.css`
  - `src/pages/customer/CustomerOrderDetailsPage.jsx`
  - `src/pages/seller/SellerOrdersPage.jsx`
- **Components**: `.delivery-timeline`, `.order-header`, `.status-filter-pills`
- **Implementation Details**:
  1. In `src/App.css`, update mobile timeline behavior for screens `< 500px`:
     ```css
     @media (max-width: 500px) {
       .delivery-timeline {
         flex-direction: column;
         align-items: flex-start;
         gap: 16px;
         padding: 8px 16px;
       }
       .timeline-step {
         display: flex;
         flex-direction: row;
         align-items: center;
         gap: 12px;
         width: 100%;
       }
       .step-label {
         font-size: 0.88rem;
         text-align: left;
         word-break: normal;
       }
     }
     ```
  2. On `/seller/orders`, adjust mobile page title font size and wrap order card header:
     ```css
     @media (max-width: 640px) {
       .seller-orders-title {
         font-size: 1.4rem;
         line-height: 1.25;
       }
       .order-card-header {
         flex-wrap: wrap;
         gap: 8px;
       }
       .order-status-filter-bar {
         overflow-x: auto;
         -webkit-overflow-scrolling: touch;
         padding-bottom: 6px;
         white-space: nowrap;
       }
     }
     ```
- **Regression Risk**: Very Low.
- **Verification**: Open `/customer/orders/:id` and `/seller/orders` on 375×812; verify milestone steps read clearly without single-letter wraps and order cards format cleanly.

---

## Phase 4: Product Card Height Harmonization & Button Baseline Pinning (P2 Alignment)
- **Objective**: Ensure product cards within a row maintain consistent heights and action buttons align on an identical horizontal baseline.
- **Target Issues**: `UI-CUST-CRD-001`.
- **Affected Files**:
  - `src/App.css`
- **Components**: `.customer-product-card`, `.card-title-link`, `.card-actions-row`
- **Implementation Details**:
  1. Enforce strict flex layout and column growth on product cards:
     ```css
     .customer-product-card {
       display: flex;
       flex-direction: column;
       height: 100%;
     }
     .customer-product-card .card-content {
       display: flex;
       flex-direction: column;
       flex: 1;
     }
     ```
  2. Standardize title and seller info minimum heights:
     ```css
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
       gap: 6px;
     }
     ```
  3. Pin the bottom price & action row:
     ```css
     .customer-product-card .card-actions-row {
       margin-top: auto;
       padding-top: 12px;
       border-top: 1px solid var(--border-subtle);
     }
     ```
- **Regression Risk**: Very Low.
- **Verification**: Inspect `/customer/products` across desktop (1280px, 1440px, 1920px) and tablet (768px); verify `Add to Cart` buttons align across cards with varying title and seller lengths.

---

## Phase 5: Onboarding & Promotion Cards Button Baseline Alignment (P2 Alignment)
- **Objective**: Align CTA buttons in the `/signup` onboarding gateway and the promotion tier pricing cards.
- **Target Issues**: `UI-AUTH-BTN-001`, `UI-ADM-PRM-001`.
- **Affected Files**:
  - `src/App.css`
- **Components**: `.signup-choice-card`, `.premium-plan-card`
- **Implementation Details**:
  1. Align `/signup` choice cards:
     ```css
     .signup-choice-card {
       display: flex;
       flex-direction: column;
       height: 100%;
     }
     .signup-choice-card p {
       flex: 1;
       min-height: 4.8em;
     }
     .signup-choice-card .btn {
       margin-top: auto;
     }
     ```
  2. Align promotion tier cards (`/seller/premium` and `/admin/promotions`):
     ```css
     .premium-plan-card {
       display: flex;
       flex-direction: column;
       height: 100%;
     }
     .premium-plan-card .features-list {
       flex: 1;
     }
     .premium-plan-card .plan-action-container {
       margin-top: auto;
       padding-top: 16px;
     }
     ```
- **Regression Risk**: Very Low.
- **Verification**: Inspect `/signup` and `/seller/premium` on desktop 1280px; verify CTA buttons align along a single horizontal baseline.

---

## Phase 6: Admin KPI Tablet Layout Balancing (P2 Responsive Grid)
- **Objective**: Fix the awkward 3 + 2 layout of the 5 KPI cards on 768px tablet displays.
- **Target Issues**: `UI-ADM-KPI-001`.
- **Affected Files**:
  - `src/App.css`
- **Component**: `.admin-kpi-bar`
- **Implementation Details**:
  ```css
  @media (min-width: 641px) and (max-width: 1024px) {
    .admin-kpi-bar {
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
    }
    .admin-kpi-bar .kpi-card:last-child {
      grid-column: span 2;
    }
  }
  @media (min-width: 1025px) {
    .admin-kpi-bar {
      grid-template-columns: repeat(5, 1fr);
    }
  }
  ```
- **Regression Risk**: Very Low.
- **Verification**: View `/admin` at 768×1024; verify KPI cards form a balanced, deliberate layout without awkward gaps.

---

## Phase 7: Mobile Touch Targets & Search Placeholder Polish (P3 Polish)
- **Objective**: Polish search input placeholder and ensure all mobile interactive targets exceed 44px.
- **Target Issues**: `UI-GST-SRC-001`.
- **Affected Files**:
  - `src/App.css`
- **Implementation Details**:
  - Add text overflow ellipsis to `.hero-search-wrapper input` on mobile so placeholder text does not clash with the `Find Nearby` button.
- **Regression Risk**: Very Low.
- **Verification**: Inspect `/` on 375×812; verify clean placeholder display.

---

## Phase 8: Vacant Whitespace Optimization & Container Constraints (P3 Whitespace)
- **Objective**: Balance single-item states in wishlist and constrain wide containers on 1920px screens.
- **Target Issues**: `UI-CUST-WSH-001`, `UI-SEL-WRK-001`.
- **Affected Files**:
  - `src/App.css`
- **Implementation Details**:
  - Set `max-width: 1240px; margin: 0 auto;` on `.portal-content-container`.
  - In `/customer/wishlist`, set `max-width: 320px` when grid contains only one item, or add a subtle "Explore More Nearby Stores" recommendation tile.
- **Regression Risk**: Very Low.
- **Verification**: Inspect `/customer/wishlist` and `/seller/orders` at 1920×1080.

---

## Phase 9: Automated Regression & Build Verification Suite
- **Objective**: Validate code integrity and verify that all linting, build, and E2E suites pass without errors.
- **Verification Steps**:
  1. `npm run lint` (0 errors, max existing warnings).
  2. `npm run build` (Clean production bundle generation).
  3. `node scripts/smoke-test-production.js` (Verify live Supabase order creation and role gates).
  4. Console error inspection (0 runtime errors).

---

## Phase 10: Human-Level Visual Verification Across All 7 Viewports
- **Objective**: Capture final screenshot evidence across all 4 portals (Guest, Customer, Seller, Admin) and all 7 viewports to confirm that all 14 documented issues are completely resolved.
- **Deliverable**: Final visual walkthrough and updated screenshots in `test-artifacts/audit-screenshots/`.

---

## Final Review & Sign-Off Gate
> [!IMPORTANT]
> This implementation plan is ready for execution. Per instructions, **no code has been modified in Phase 1**. Execution will commence only after the user gives explicit confirmation to proceed.

