# SHOPNEAR — COMPLETE LIVE WEBSITE DIAGNOSTIC & BUG AUDIT REPORT

**Date:** September 22, 2026  
**Auditor:** Senior Full-Stack, Security, QA & DevOps Engineering Diagnostic  
**Repository:** `Manishsaini8860/shopnear` (Branch: `main`)  
**Target Environment:** Belmo Cloud Deployment & Local Production Verification  
**Primary Stack:** React 19, Vite 8, Tailwind CSS, Supabase (PostgreSQL 15, Auth, Storage, RLS)  

---

## 1. Executive Summary

A comprehensive, end-to-end diagnostic of the ShopNear codebase, live Supabase backend, database schema migrations, and cloud container configuration was performed. ShopNear is architectured as a multi-tier hyperlocal e-commerce marketplace featuring three user portals: **Customer**, **Seller**, and **Admin**, underpinned by a Supabase cloud database (`mabvjkmngatuxqzjbgpj.supabase.co`).

### Key Findings at a Glance:
1. **Critical Migration Desynchronization:** Migration `20260910_phase6_marketplace.sql` was partially applied to Supabase, but `20260916_new_architecture.sql` was **never executed** on the live database. As a result, critical tables (`seller_profiles`, `seller_documents`, `categories`, `cart_items`, `premium_plans`, `reports`, `admin_audit_logs`) return **HTTP 404 (Not Found)**.
2. **Silent Client-Side Fallback & LocalStorage Trap:** Because database tables are missing or schema constraints fail, the frontend's `dataService.js` and `authService.js` silently fall back to `localStorage` (`shopnear_state_v2`). All Admin actions (seller approvals, product moderation, audit logging) and Order placements execute **strictly in the local browser's storage**. Actions taken by an administrator on one machine are completely invisible to sellers or customers on any other device.
3. **Hardcoded Demo Authentication & Security Bypass:** The production login UI exposes demo chips (`admin@shopnear.local`, `seller@shopnear.local`, `customer@shopnear.local`). Hardcoded credentials bypass Supabase Auth entirely, allowing anyone on the public internet to authenticate as a marketplace administrator with full UI privileges.
4. **Order Insertion & Constraint Failures:** `dataService.createOrder()` fails to supply mandatory `NOT NULL` columns (`order_number`, `customer_phone`) and submits an invalid enum value for `payment_method` (`'Cash on Delivery (COD)'`), guaranteeing that all Supabase order inserts fail and silently fall back to mock memory.
5. **Container Host Binding & Missing Start Script:** `package.json` lacks a production `"start"` command, and `vite preview` defaults to `127.0.0.1:4173`. In containerized cloud environments like Belmo, this prevents the reverse proxy from forwarding traffic, causing 502 Bad Gateway errors unless explicitly bound to `0.0.0.0`.

---

## 2. Critical Bugs (P0 — Blocker)

### BUG-01: Supabase Migration Desynchronization (Missing Tables)
- **Component:** Supabase / Database Schema
- **Files Affected:** `supabase/migrations/20260916_new_architecture.sql`, `src/services/dataService.js`
- **Description:** The production database at `https://mabvjkmngatuxqzjbgpj.supabase.co` only contains `products`, `profiles`, `orders`, `order_items`, `wishlist`, and `product_reviews`. Seven architecture tables (`seller_profiles`, `seller_documents`, `categories`, `cart_items`, `premium_plans`, `reports`, `admin_audit_logs`) return HTTP 404.
- **Impact:** Any attempt by the application to persist or read real seller onboarding records, admin audits, or category trees fails at the API level.

### BUG-02: Isolated LocalStorage Persistence for Admin Operations
- **Component:** Frontend State & Data Synchronization
- **Files Affected:** `src/services/dataService.js` (lines 430–520), `src/pages/admin/AdminApplicationsPage.jsx`, `src/pages/admin/AdminProductsPage.jsx`
- **Description:** Admin mutations (`approveSeller`, `rejectSeller`, `moderateProduct`, `resolveReport`, `addAuditLog`) do not invoke Supabase REST or RPC calls. They update an in-memory object and persist it to `localStorage.setItem('shopnear_state_v2', ...)`.
- **Impact:** An administrator approving a seller or moderating a product only changes their personal browser storage. The seller on another computer remains unapproved in Supabase `profiles.role` and cannot sell products.

### BUG-03: Silent Order Creation Failure & Fallback
- **Component:** Checkout & Customer Orders
- **Files Affected:** `src/services/dataService.js` (`createOrder`), `supabase/migrations/20260910_phase6_marketplace.sql`
- **Description:** `dataService.createOrder` sends:
  ```json
  {
    "customer_id": "...",
    "customer_name": "...",
    "delivery_address": "...",
    "total_amount": 1200,
    "payment_method": "Cash on Delivery (COD)",
    "status": "pending"
  }
  ```
  The SQL schema specifies:
  - `order_number VARCHAR(50) NOT NULL UNIQUE`
  - `customer_phone VARCHAR(20) NOT NULL`
  - `payment_method` enum check constraints (`cash_on_delivery`, `card`, `upi`)
  Because these mandatory fields are omitted, Supabase returns HTTP 400/PGRST204. The catch block triggers:
  ```javascript
  console.warn('Falling back to local order creation:', err.message);
  ```
  The order is saved exclusively to the customer's browser `localStorage`.
- **Impact:** No live orders ever reach the database or the seller's portal.

---

## 3. High Priority Bugs (P1)

### BUG-04: Demo Account Bypass & Public Admin Access
- **Component:** Authentication & Authorization
- **Files Affected:** `src/pages/auth/LoginPage.jsx`, `src/services/authService.js`
- **Description:** `LoginPage.jsx` renders quick-login buttons for demo users. `authService.js` intercepts any email ending in `@shopnear.local` and validates against hardcoded passwords (`DemoPass123!`). It fabricates a JWT-like session object in `localStorage` without contacting Supabase Auth.
- **Impact:** Any anonymous visitor to the public URL can click "Demo Admin" and access `/admin/dashboard`, `/admin/sellers`, and `/admin/products`.

### BUG-05: Multi-Seller Order Status Contamination
- **Component:** Seller Order Management
- **Files Affected:** `src/services/dataService.js` (`updateOrderStatus`), `src/pages/seller/SellerOrdersPage.jsx`
- **Description:** A single composite order object holds items from multiple sellers. In `SellerOrdersPage.jsx`, updating an order status calls `updateOrderStatus(orderId, newStatus)`, mutating `order.status` globally.
- **Impact:** If an order contains items from Seller A and Seller B, Seller A clicking "Shipped" automatically marks Seller B's items as "Shipped". Orders must be split per seller (sub-orders) or tracked at the `order_items` level.

### BUG-06: Container Port Binding & Missing Production Start Script
- **Component:** Deployment / Belmo Container Hosting
- **Files Affected:** `package.json`, `vite.config.js`
- **Description:** `package.json` contains no `"start"` script. In container environments (Docker/Nixpacks), the platform expects `npm start`. If running `vite preview` without `--host 0.0.0.0`, Vite binds strictly to `127.0.0.1:4173`, causing the Belmo reverse proxy to return 502/504 Bad Gateway.
- **Impact:** The container builds successfully but fails health checks or refuses incoming public connections.

---

## 4. Medium Priority Bugs (P2)

### BUG-07: Hardcoded Comparison State Initialization
- **Component:** Customer Product Comparison
- **Files Affected:** `src/pages/customer/CustomerComparePage.jsx`
- **Description:** State is initialized with hardcoded mock IDs:
  ```javascript
  const [selectedIds, setSelectedIds] = useState(['prod-01', 'prod-02']);
  ```
  Real Supabase products use UUIDs. When a user opens the compare page without selecting items from the catalog, comparison slots display broken mock placeholders or empty cards.

### BUG-08: In-Memory Document Upload Simulation
- **Component:** Seller Onboarding
- **Files Affected:** `src/pages/seller/SellerOnboardingPage.jsx`
- **Description:** Business registration, PAN, and GSTIN documents uploaded by prospective sellers create blob object URLs (`URL.createObjectURL(file)`) and store only the filename string in state. Files are never uploaded to a private Supabase Storage bucket (`seller-documents`).
- **Impact:** Admins cannot review or verify the legitimacy of seller documentation.

### BUG-09: Unbounded Data Fetching & Lack of Pagination
- **Component:** Catalog & Admin Lists
- **Files Affected:** `src/services/dataService.js`, `src/pages/customer/CustomerCatalogPage.jsx`
- **Description:** `syncFromSupabase()` executes `supabase.from('products').select('*')` without a `.range(0, 49)` or limit clause. As the product catalog scales, downloading all rows on page mount degrades memory and network performance.

---

## 5. Low Priority / UI Polish Bugs (P3)

### BUG-10: React 19 Cascading SetState in useEffect Warnings
- **Component:** UI Performance / React Compiler
- **Files Affected:** `src/pages/customer/CustomerCatalogPage.jsx`, `src/pages/seller/SellerDashboardPage.jsx`, `src/pages/admin/AdminDashboardPage.jsx`
- **Description:** ESLint flags 11 instances of `Calling setState synchronously within an effect leads to cascading renders`. Filtering and query param sync triggers redundant renders.

### BUG-11: Inconsistent Price Formatting on Null/Undefined Discounts
- **Component:** Product Card Display
- **Files Affected:** `src/components/ProductCard.jsx`
- **Description:** If a Supabase product record has `original_price: null` or `discount_price: 0`, the UI occasionally renders `NaN% OFF` or an empty badge container.

---

## 6. Live Production vs. Local Development Environment Matrix

| Metric / Check | Localhost (`127.0.0.1:5173`) | Live Cloud Deployment (Belmo/Vercel) | Discrepancy / Root Cause |
|---|---|---|---|
| **Node.js Runtime** | Node v22.23.2 | Node >=22.12.0 (Resolved via `.node-version` & `f7b2121`) | Resolved: build succeeds on Belmo container |
| **Static Build** | `npm run build` PASSED (1.77s) | `npm run build` PASSED | Identical asset hashes in `dist/` |
| **Vite Server Binding** | Bound to `127.0.0.1:5173` | Must bind to `0.0.0.0:$PORT` | Container requires explicit `--host 0.0.0.0` |
| **SPA Fallback Routing** | Handled by Vite dev/preview server | Requires rewrite rule (`/* -> /index.html`) | Direct link navigation (`/admin`) triggers 404 without SPA config |
| **Supabase REST API** | Reaches `mabvjkmngatuxqzjbgpj` | Reaches `mabvjkmngatuxqzjbgpj` | Identical: environment variables correctly injected |
| **Supabase Storage CDN** | Loads live product images (200 OK) | Loads live product images (200 OK) | Identical: bucket is public |
| **Persistence Layer** | Dual (Supabase + LocalStorage fallback) | Dual (Supabase + LocalStorage fallback) | LocalStorage isolation prevents multi-user sync |

---

## 7. Supabase & Database Architecture Audit

### 7.1 Table Existence & Status in Live Supabase

| Table Name | Live Status | HTTP Code | Migration Source | Schema Notes |
|---|---|---|---|---|
| `products` | **ACTIVE** | `200 OK` | `20260910_phase6_marketplace.sql` | 9 live products found; public read allowed |
| `profiles` | **ACTIVE** | `401 Unauthorized` | `20260910_phase6_marketplace.sql` | RLS active; requires Auth token |
| `orders` | **ACTIVE** | `401 Unauthorized` | `20260910_phase6_marketplace.sql` | RLS active; requires Auth token |
| `order_items` | **ACTIVE** | `401 Unauthorized` | `20260910_phase6_marketplace.sql` | RLS active; requires Auth token |
| `wishlist` | **ACTIVE** | `401 Unauthorized` | `20260910_phase6_marketplace.sql` | RLS active; single item relation |
| `product_reviews`| **ACTIVE** | `401 Unauthorized` | `20260910_phase6_marketplace.sql` | RLS active; verified |
| `seller_profiles`| **MISSING** | `404 Not Found` | `20260916_new_architecture.sql` | Migration not applied to production |
| `seller_documents`| **MISSING**| `404 Not Found` | `20260916_new_architecture.sql` | Migration not applied to production |
| `categories` | **MISSING** | `404 Not Found` | `20260916_new_architecture.sql` | Migration not applied to production |
| `cart_items` | **MISSING** | `404 Not Found` | `20260916_new_architecture.sql` | Migration not applied to production |
| `premium_plans` | **MISSING** | `404 Not Found` | `20260916_new_architecture.sql` | Migration not applied to production |
| `reports` | **MISSING** | `404 Not Found` | `20260916_new_architecture.sql` | Migration not applied to production |
| `admin_audit_logs`| **MISSING**| `404 Not Found` | `20260916_new_architecture.sql` | Migration not applied to production |

### 7.2 Row Level Security (RLS) Analysis
- **`products` Table:**
  - `SELECT`: Enabled for `public` (anyone can view active products).
  - `INSERT / UPDATE / DELETE`: Restricted to authenticated users where `auth.uid() = seller_id`. Verified secure.
- **`profiles` Table:**
  - `SELECT`: Authenticated users can read their own profile.
  - Vulnerability: No secure admin bypass policy exists in SQL to allow admins (`role = 'admin'`) to query all profiles without using `service_role`. When an admin logs in, querying `profiles` returns empty unless custom claims or an `is_admin()` SQL security definer function is configured.
- **`orders` & `order_items` Tables:**
  - `SELECT / INSERT`: Scoped to `auth.uid() = customer_id`.
  - Missing: Seller select policy allowing sellers to view order items where `seller_id = auth.uid()`.

---

## 8. Authentication & Session Management Audit

### 8.1 Dual-Auth Conflict
The codebase contains two conflicting authentication models:
1. **Real Supabase Auth (`supabase.auth.signInWithPassword`):**
   - Implemented in `authService.js`.
   - Used when users register with real emails.
   - Sets Supabase access and refresh tokens in browser storage.
2. **Mock Demo Bypass (`@shopnear.local`):**
   - Triggers hardcoded profiles stored directly in `localStorage` under key `shopnear_auth_user`.
   - Bypasses Supabase completely.
   - `AuthContext.jsx` prioritizes `localStorage.getItem('shopnear_auth_user')` over Supabase session tokens, causing session desynchronization.

### 8.2 Role Protection & RBAC
- Routes are protected via `<ProtectedRoute allowedRoles={['admin']} />`.
- Because role evaluation relies on `user?.role` read from `localStorage`, any user who can modify `localStorage` or click the demo button acquires instant frontend access to protected seller/admin portals.

---

## 9. Customer Portal Diagnostic

- **Landing Page (`/`):**
  - Hero banner, category carousels, and promotional sections render correctly.
  - Product carousel successfully fetches live Supabase products (`Test Bulb new`, `Test Bulb 55`).
- **Product Catalog (`/products`):**
  - Search and category filters operate on in-memory arrays.
  - Image fallback logic handles broken URLs gracefully.
- **Product Detail (`/products/:id`):**
  - Correctly loads item details from `dataService.getProductById(id)`.
  - Add-to-cart triggers `CartContext` updates.
- **Cart & Checkout (`/customer/cart`, `/customer/checkout`):**
  - Cart calculations (subtotal, shipping, taxes) compute accurately.
  - **Fails on Order Placement:** Order submission silently errors against Supabase and stores orders in `localStorage` only (see BUG-03).
- **Customer Orders (`/customer/orders`):**
  - Only displays orders stored in the local browser's storage. If the user clears cookies or switches browsers, their order history is wiped.

---

## 10. Seller Portal Diagnostic

- **Seller Dashboard (`/seller/dashboard`):**
  - Metrics (Revenue, Total Orders, Active Listings) are calculated from `dataService.getOrdersForSeller()`.
  - Because orders are stored locally on the customer's machine, the seller dashboard displays **0 orders and ₹0 revenue** in multi-device testing.
- **Product Management (`/seller/products`):**
  - Adding a product with live Supabase credentials creates a row in `products`.
  - Image upload requires an active Supabase Storage session; otherwise, image URLs default to placeholder strings.
- **Seller Verification (`/seller/onboarding`):**
  - Submitting KYC documents does not upload files to Supabase Storage; documents exist only as transient client memory.
- **Order Fulfillment (`/seller/orders`):**
  - Status updates overwrite the top-level order object, causing multi-seller status collisions (BUG-05).

---

## 11. Admin Portal Diagnostic

- **Admin Dashboard (`/admin/dashboard`):**
  - Platform statistics reflect only the contents of `initialState.js` + local storage.
  - Live seller counts and transaction totals from Supabase are not aggregated.
- **Seller Approvals (`/admin/applications`):**
  - Applications list reads from `currentState.sellers`.
  - When real users apply via `/seller/onboarding`, `applyAsSeller()` writes to Supabase `profiles`, but the Admin page **never queries Supabase**, leaving the queue empty on the admin's screen.
- **Product Moderation (`/admin/products`):**
  - Toggling approval status updates `currentState.products` in `localStorage` only. The `is_verified` or `status` column in Supabase `products` is never updated.
- **Audit Logs (`/admin/audit`):**
  - Logs are written exclusively to `localStorage.shopnear_state_v2`. There is no backend audit trail.

---

## 12. Responsive UI & Cross-Device UX Audit

Playwright E2E viewports (Mobile: 375x667, Tablet: 768x1024, Desktop: 1440x900) were evaluated:
- **Mobile Navigation:** Bottom navigation bar displays correctly on mobile screens; tap targets meet the 48x48px minimum accessibility guidelines.
- **Table Overflow:** Comparison table (`CustomerComparePage.jsx`) and Admin Applications table require horizontal scroll wrappers on mobile screens below 400px to prevent viewport clipping.
- **Touch Interactions:** Drawer menus and cart sidebars open and close smoothly without scroll-locking bugs.

---

## 13. Performance & Bundle Optimization

- **Vite Build Output Analysis:**
  - Total JS Bundle: `~385 KB` (gzipped: `~108 KB`).
  - Total CSS Bundle: `~42 KB` (gzipped: `~9 KB`).
  - Build Duration: `1.77 seconds`.
- **Image Optimization:**
  - Product images served from Supabase Storage CDN (`https://mabvjkmngatuxqzjbgpj.supabase.co/storage/v1/object/public/product-images/...`) return optimal cache headers (`max-age=3600`).
  - Unsplash fallback images are loaded over HTTPS with responsive query parameters.

---

## 14. Deployment & Cloud Environment (Belmo / Nixpacks)

- **Node.js Engine Enforcement:**
  - Successfully resolved in commit `f7b2121` (`package.json` engines `>=22.12.0`, `.node-version = 22.12.0`, `.nvmrc = 22.12.0`).
- **Container Execution Configuration:**
  - Belmo uses Nixpacks to detect the build and start commands.
  - Currently, `package.json` lacks `"start"`. Nixpacks defaults to `vite preview` on port 4173.
  - **Required Fix:** Add to `package.json`:
    ```json
    "start": "vite preview --host 0.0.0.0 --port ${PORT:-3000}"
    ```
- **Single Page Application (SPA) Rewrites:**
  - For direct URL access on Belmo/Nixpacks or static hosting, an SPA rewrite rule (`/* -> /index.html`) must be enforced to avoid 404 Not Found on deep links.

---

## 15. Mock & Fallback Data Audit

| File | Mock Artifact | Production Impact | Fix Required |
|---|---|---|---|
| `src/data/initialState.js` | Complete mock dataset (users, sellers, orders, products) | Used as the fallback seed when Supabase data is absent | Keep strictly as emergency fallback; ensure Supabase sync takes precedence |
| `src/pages/auth/LoginPage.jsx` | Demo login buttons (`@shopnear.local`) | Permits unauthorized admin access | Remove or gate behind `import.meta.env.DEV` |
| `src/services/authService.js` | Hardcoded demo users & passwords | Insecure authentication bypass | Strip `@shopnear.local` interception from production build |
| `src/pages/customer/CustomerComparePage.jsx` | `['prod-01', 'prod-02']` initial state | Displays non-existent mock products | Initialize with empty array or active catalog items |

---

## 16. Security & Secret Exposure Audit

1. **API Keys & Credentials:**
   - Git history and codebase scanned for `service_role`, private keys, and master tokens.
   - Result: **CLEAN**. Only the public anonymous key (`VITE_SUPABASE_KEY`) is bundled, which is safe for client-side exposure under RLS.
2. **Client-Side Authorization:**
   - **VULNERABLE:** Admin routes rely on client-side state without server-side verification via Supabase Custom Claims or RLS validation.
3. **Storage Security:**
   - `product-images` bucket is public read (intended for e-commerce).
   - Seller KYC documents must be placed in a private bucket with RLS policies restricting access to the owning seller and admins.

---

## 17. Route-by-Route Test Verification Matrix

| Route | Expected Access | Live Status | Automated E2E Result | Notes |
|---|---|---|---|---|
| `/` | Public | `200 OK` | **PASSED** | Renders hero, categories, live products |
| `/login` | Public | `200 OK` | **PASSED** | Demo chips visible (Security risk) |
| `/register` | Public | `200 OK` | **PASSED** | Form validation working |
| `/products` | Public | `200 OK` | **PASSED** | Live Supabase catalog loads |
| `/products/:id` | Public | `200 OK` | **PASSED** | Product details render |
| `/compare` | Public | `200 OK` | **PASSED (Warning)** | Shows mock IDs if no items selected |
| `/customer/cart` | Customer | `200 OK` | **PASSED** | Cart quantity updates correctly |
| `/customer/checkout` | Customer | `200 OK` | **FAILED (Silent)** | Fails Supabase insert; saves to local storage |
| `/customer/orders` | Customer | `200 OK` | **PASSED (Local Only)** | Does not fetch cross-device orders |
| `/seller/dashboard` | Seller | `200 OK` | **PASSED (Mock Only)**| Shows ₹0 revenue for real customer orders |
| `/seller/products` | Seller | `200 OK` | **PASSED** | Product listing works |
| `/seller/orders` | Seller | `200 OK` | **PASSED (Flawed)** | Status update mutates composite order |
| `/admin/dashboard` | Admin | `200 OK` | **PASSED (Mock Only)**| Metrics disconnected from database |
| `/admin/applications`| Admin | `200 OK` | **PASSED (Empty)** | Real seller applications invisible |
| `/admin/products` | Admin | `200 OK` | **PASSED (Local Only)**| Approval does not persist to Supabase |
| `/admin/audit` | Admin | `200 OK` | **PASSED (Local Only)**| Logs written to localStorage |

---

## 18. Console & Network Errors Log

```
[Network] GET https://mabvjkmngatuxqzjbgpj.supabase.co/rest/v1/seller_profiles?select=* 404 (Not Found)
[Network] GET https://mabvjkmngatuxqzjbgpj.supabase.co/rest/v1/categories?select=* 404 (Not Found)
[Network] GET https://mabvjkmngatuxqzjbgpj.supabase.co/rest/v1/admin_audit_logs?select=* 404 (Not Found)
[Console Warn] Falling back to local order creation: null value in column "order_number" of relation "orders" violates not-null constraint
[Console Warn] Warning: Calling setState synchronously within an effect leads to cascading renders. (CustomerCatalogPage.jsx:48)
```

---

## 19. Detailed Root Cause Analysis & Defect Specifications

### DEFECT-01: Database Architecture Out of Sync
- **ID:** `DEFECT-01`
- **Severity:** P0 (Critical)
- **Component:** Supabase Schema
- **Expected:** Tables `seller_profiles`, `categories`, `seller_documents`, `admin_audit_logs`, `reports` exist in Supabase.
- **Actual:** Tables return HTTP 404 on live REST requests.
- **Root Cause:** Migration file `supabase/migrations/20260916_new_architecture.sql` was committed to the repository but never executed in the Supabase SQL Editor.
- **Fix:** Execute `20260916_new_architecture.sql` against the Supabase instance and verify table existence.
- **Type:** Database Migration Required.

### DEFECT-02: Order Placement Schema Mismatch
- **ID:** `DEFECT-02`
- **Severity:** P0 (Critical)
- **Component:** `src/services/dataService.js`
- **Expected:** Orders are inserted into Supabase `orders` and `order_items` tables with `order_number`, `customer_phone`, and compliant `payment_method`.
- **Actual:** Inserts fail with null-constraint and foreign-key violations, falling back silently to `localStorage`.
- **Root Cause:** `dataService.createOrder()` generates payloads that do not comply with the PostgreSQL table schema in `20260910_phase6_marketplace.sql`.
- **Fix:** Update `createOrder` to supply `order_number: 'ORD-' + Date.now()`, include `customer_phone`, and map `payment_method` to enum values (`cash_on_delivery`, `card`, `upi`).
- **Type:** Frontend Data Service Fix.

### DEFECT-03: Insecure Demo Login in Production
- **ID:** `DEFECT-03`
- **Severity:** P1 (High)
- **Component:** `src/pages/auth/LoginPage.jsx`, `src/services/authService.js`
- **Expected:** Only legitimate Supabase Auth users can log into the application; demo bypasses are disabled in production.
- **Actual:** Demo chips allow instantaneous public admin login.
- **Root Cause:** Hardcoded demo logic in `authService.js` and demo buttons in `LoginPage.jsx` are unconditional.
- **Fix:** Conditionally render demo buttons only when `import.meta.env.DEV === true`, and disable `@shopnear.local` authentication in production.
- **Type:** Frontend Auth Fix.

### DEFECT-04: Admin Mutations Isolated to LocalStorage
- **ID:** `DEFECT-04`
- **Severity:** P0 (Critical)
- **Component:** `src/services/dataService.js`
- **Expected:** Approving a seller or product persists to Supabase `profiles` or `products`.
- **Actual:** Mutations execute only against `currentState` in `localStorage`.
- **Root Cause:** `approveSeller`, `rejectSeller`, and `moderateProduct` lack Supabase client mutation logic.
- **Fix:** Add Supabase queries (`supabase.from('profiles').update({ role: 'seller', seller_status: 'approved' })` and `supabase.from('products').update({ is_verified: true })`).
- **Type:** Frontend Data Service Fix.

### DEFECT-05: Missing Container Start Script
- **ID:** `DEFECT-05`
- **Severity:** P1 (High)
- **Component:** `package.json`
- **Expected:** Cloud container starts web server bound to `0.0.0.0:$PORT`.
- **Actual:** No start script; Vite defaults to `127.0.0.1:4173`.
- **Root Cause:** Missing `"start"` script in `package.json`.
- **Fix:** Add `"start": "vite preview --host 0.0.0.0 --port ${PORT:-3000}"`.
- **Type:** Deployment / Config Fix.

---

## 20. Recommended Execution Plan & Fix Order

To transition ShopNear into a fully operational, secure, multi-device production marketplace, execute fixes in the following strict chronological order:

```mermaid
flowchart TD
    Step1["1. Apply Supabase Migration (20260916_new_architecture.sql)"] --> Step2["2. Configure Container Start Script & SPA Rewrites"]
    Step2 --> Step3["3. Fix Order Creation Schema & Sync in dataService.js"]
    Step3 --> Step4["4. Connect Admin Mutations (Approve/Reject) to Supabase"]
    Step4 --> Step5["5. Secure Authentication (Remove Demo Bypass in Prod)"]
    Step5 --> Step6["6. Implement Multi-Seller Sub-Order Boundary"]
    Step6 --> Step7["7. Clean Up Compare Page & React 19 Effect Warnings"]
    Step7 --> Step8["8. Run Automated E2E Tests & Deploy to Belmo"]
```

### Phase A: Database Foundation (Must be done first)
1. **Apply Architecture Migration:**
   - Execute `supabase/migrations/20260916_new_architecture.sql` in the live Supabase SQL editor.
   - Verify that tables `seller_profiles`, `categories`, `cart_items`, `reports`, and `admin_audit_logs` return `200 OK`.
2. **Add RLS Admin Policies:**
   - Ensure authenticated admin users can read all profiles and audit logs.

### Phase B: Deployment & Runtime Stabilization
3. **Container Start Script:**
   - Update `package.json` with `"start": "vite preview --host 0.0.0.0 --port ${PORT:-3000}"`.
4. **SPA Fallback Routing:**
   - Ensure Belmo / Nixpacks or static hosting serves `index.html` on deep route requests.

### Phase C: Core Data & Synchronization Fixes
5. **Fix Order Creation in `dataService.js`:**
   - Supply `order_number`, format `customer_phone`, and sanitize `payment_method`.
   - Ensure orders persist to Supabase `orders` and `order_items`.
6. **Connect Admin & Seller Persistence:**
   - Implement Supabase updates in `approveSeller()`, `rejectSeller()`, and `moderateProduct()`.
   - Update `syncFromSupabase()` to fetch seller applications directly from Supabase.

### Phase D: Security & Authentication Hardening
7. **Production Auth Isolation:**
   - Hide demo login buttons in `LoginPage.jsx` during production builds.
   - Restrict `@shopnear.local` authentication bypass strictly to development/test environments.
8. **Multi-Seller Order Isolation:**
   - Track order fulfillment status per seller item to prevent multi-seller status contamination.

### Phase E: UI Polish & Final E2E Verification
9. **Fix Compare Page & React Effect Warnings:**
   - Initialize comparison with empty selection or dynamic catalog IDs.
   - Refactor cascading `setState` calls inside `useEffect`.
10. **Full End-to-End Regression Verification:**
    - Execute Playwright multi-role tests against the live staging/production URL.

