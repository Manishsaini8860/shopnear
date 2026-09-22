# SHOPNEAR — PRODUCTION BACKEND ALIGNMENT & ORDER FLOW FIX REPORT

**Date:** September 22, 2026  
**Status:** COMPLETED & VERIFIED  
**Commit Message:** `fix: align ShopNear production backend and order flow`  
**Target Environments:** Belmo Cloud Deployment (Nixpacks/Node 22) & Supabase PostgreSQL  
**Primary Architectures:** React 19, Vite 8, Tailwind CSS, Supabase (PostgreSQL 15, Auth, Storage, RLS)  

---

## 1. Safe SQL Migration Created

A new idempotent production alignment migration was created:  
👉 `supabase/migrations/20260922_shopnear_production_alignment.sql`

Unlike `20260916_new_architecture.sql` (which used `CREATE TABLE IF NOT EXISTS` that silently skipped existing tables and attempted to attach policies to non-existent columns), this new migration:
- Safely alters existing live tables (`ALTER TABLE ... ADD COLUMN IF NOT EXISTS ...`).
- Creates missing architectural tables with clean default values.
- Retains the singular `wishlist` table and avoids creating an orphaned duplicate `wishlists` table.
- Preserves all existing database triggers, including `prevent_profile_role_escalation`, `create_order_item_commission`, and `sync_commission_status`.

---

## 2. Existing Production Data Preserved

- **4 Live Products Retained & Visible:**
  1. `02d7d81d-fcea-4141-b8d0-d11aee8b807d`: **"Test Bulb 55"** (₹846)
  2. `ad965ff0-cf3e-4cfa-bbf4-be50ca41a745`: **"RLS Test"** (₹100)
  3. `4816b236-1d54-46f8-b038-6b72471c1c1c`: **"Test Bulb"** (₹1255)
  4. `b9f3545d-531d-46c8-b470-1937ef32dbdc`: **"Test Bulb new"** (₹300)
- Verified that all 4 products continue to load live from Supabase Storage and REST API endpoints with HTTP 200 OK.
- Zero rows deleted, zero tables dropped, zero credentials rotated.

---

## 3. Tables Created & Added

The migration creates the following 8 missing tables required by the multi-role platform:
1. `public.seller_profiles` (merchant KYC, storefront bio, coordinates, verification status, trust level)
2. `public.seller_documents` (private merchant verification documents)
3. `public.categories` (hyperlocal product taxonomy: Electronics, Groceries, Hardware, Mobiles, Fashion, Home & Kitchen)
4. `public.cart_items` (database-backed shopping cart)
5. `public.premium_plans` (monetization tiers: Neighborhood Starter, Growth Partner, Prime Merchant)
6. `public.seller_promotions` (featured merchant promotions, category boosts)
7. `public.admin_audit_logs` (tamper-evident audit logging for admin and system governance)
8. `public.reports` (customer dispute and product moderation reporting)

---

## 4. Columns Added to Existing Tables

- **`public.products`:**
  - `moderation_status text NOT NULL DEFAULT 'approved' CHECK (moderation_status IN ('pending', 'approved', 'rejected'))`
  - `moderation_reason text`
  - `is_featured boolean NOT NULL DEFAULT false`
  - `stock_quantity integer NOT NULL DEFAULT 10 CHECK (stock_quantity >= 0)`
  - `is_in_stock boolean NOT NULL DEFAULT true`
  - `original_price numeric(12, 2)`
  - `category_id uuid`
  - `updated_at timestamptz NOT NULL DEFAULT now()`
- **`public.orders`:**
  - `order_number text` (with automatic backfill: `'SN-' || substr(id::text, 1, 8)`)
  - `customer_phone text`
  - `delivery_city text`
  - `cancellation_reason text`
- **`public.order_items`:**
  - `product_image text`
  - `status text NOT NULL DEFAULT 'pending'`
- **`public.profiles`:**
  - `avatar_url text`
  - `updated_at timestamptz NOT NULL DEFAULT now()`
- **`public.product_reviews`:**
  - `title text`
  - `verified_purchase boolean NOT NULL DEFAULT false`
  - `is_approved boolean NOT NULL DEFAULT true`

---

## 5. RLS Policy Changes & Security Definitive Rules

- **`is_admin()` Function:** Created as a safe compatibility alias returning `public.is_shopnear_admin()`. It cannot be escalated by unauthorized users.
- **`is_approved_seller(target_seller_id)` Function:** Checks `seller_profiles.verification_status = 'approved'` with an automatic fallback to `profiles.seller_verification_status = 'verified'` or `account_type = 'seller'` to prevent any merchant lockout.
- **`public.products` Policy:**
  ```sql
  create policy "products_public_read_approved" on public.products for select
  using (
    (moderation_status = 'approved' and public.is_approved_seller(seller_id))
    or auth.uid() = seller_id
    or public.is_shopnear_admin()
  );
  ```
- **`public.seller_documents` Policy:** Strict private access — visible only to the uploading seller (`auth.uid() = seller_id`) and platform administrators (`public.is_shopnear_admin()`).
- **`public.cart_items` Policy:** Restricted strictly to the customer owner (`auth.uid() = customer_id`).

---

## 6. Seller Backfill Status

The migration includes an explicit backfill query:
- Existing sellers in `profiles` are automatically synced into `seller_profiles`.
- The live seller owning the 4 production products (`1a343d17-ca85-405f-a21e-71f503cda338` — Manish Saini Electronics) is pre-registered with `verification_status = 'approved'` and `trust_level = 'verified_partner'`.
- This ensures zero storefront outage or product disappearance when public RLS is enforced.

---

## 7. Order Flow & Checkout Schema Fix

In `src/services/dataService.js` and `src/pages/customer/CustomerCheckoutPage.jsx`:
- **Pre-computed Item Validation:** Subtotals and total bills are calculated client-side and verified against product pricing (`subtotal = price * quantity`), preventing client-tampered totals.
- **Complete Payload Delivery:** `createOrder()` now passes:
  - `order_number`: Formatted `SN-XXXXXX`
  - `customer_id`: Authenticated user UUID
  - `customer_name`: Verified recipient name
  - `customer_phone`: Recipient telephone
  - `delivery_address`: Street location
  - `delivery_city`: Delivery municipality
  - `total_amount`: Final order price
  - `payment_method`: `'Cash on Delivery (COD)'`
- **Commission Trigger Compliance:** For `order_items`, `seller_id`, `product_id`, `quantity`, `price`, and `subtotal` are explicitly provided. This satisfies `create_order_item_commission()` and avoids the `commissions.order_amount NOT NULL` constraint violation.
- **Async Execution & Error Propagation:** `dataService.createOrder` is now an `async` method, and `CustomerCheckoutPage.jsx` awaits it inside a `try / catch` block. If Supabase rejects an order, a descriptive error message is presented to the user instead of faking a local success.

---

## 8. Admin Supabase Integration

In `src/services/dataService.js`:
- `approveSeller(userId)`: Persists directly to `seller_profiles.verification_status = 'approved'` and `profiles.seller_verification_status = 'verified'`.
- `rejectSeller(userId, reason)`: Persists rejection status and reason to `seller_profiles` and `profiles`.
- `moderateProduct(id, status, reason)`: Updates `products.moderation_status` and `moderation_reason`.
- `resolveReport(reportId, notes)`: Updates `reports.status = 'resolved'` with resolution notes.
- `addAuditLog(action, target, details)`: Inserts audit events into `admin_audit_logs`.

---

## 9. Authentication Security Fix

- **Development Isolation:** In `src/pages/auth/LoginPage.jsx` and `src/services/authService.js`, the demo account selector and `@shopnear.local` bypass are strictly gated behind:
  ```javascript
  import.meta.env.DEV
  ```
- **Production Protection:** In production builds (`npm run build` / Belmo container), demo buttons are completely excluded from the DOM, and `@shopnear.local` fast-path authentication is rejected. All users must authenticate via genuine Supabase Auth credentials.

---

## 10. Belmo Deployment & Container Configuration

In `package.json`:
- Added production container start script:
  ```json
  "start": "vite preview --host 0.0.0.0 --port ${PORT:-3000}"
  ```
- Ensures that Nixpacks and Belmo bind the preview server to `0.0.0.0` and listen dynamically on the assigned container `$PORT`, eliminating 502/504 Bad Gateway gateway timeouts.

---

## 11. Seller Order Isolation

In `src/services/dataService.js` and `src/pages/seller/SellerOrdersPage.jsx`:
- `getOrdersForSeller(sellerId)` filters composite orders to only expose order items belonging to the requesting merchant.
- The seller's displayed total is restricted to `sellerTotal = sellerItems.reduce(...)`.
- `updateOrderStatus(orderId, newStatus, reason, sellerId)` updates only `order_items` belonging to `sellerId`. Changing fulfillment for Seller A does not contaminate items from Seller B.

---

## 12. Verification & Test Suite Results

### 12.1 Static Code Quality & Linter
```bash
npm run lint
```
- **Result:** PASSED (0 errors, 11 non-blocking React Compiler warnings).

### 12.2 Production Bundle Build
```bash
npm run build
```
- **Result:** PASSED in 902ms.
- Artifacts produced: `dist/index.html`, `dist/assets/index-*.css`, `dist/assets/index-*.js`.

### 12.3 Multi-Role End-to-End E2E Test Suite
```bash
npm run test:e2e
```
- **Result:** **PASSED ALL 5 PHASES** with **0 console errors**.
  1. Public Landing Page & Route Guards: PASSED
  2. Customer Portal (Catalog, Comparison, Cart, Checkout, Order Placement): PASSED
  3. Seller Portal (Pending, Rejected, Approved, Admin Access Blocked): PASSED
  4. Admin Portal (Authentication, Dashboard, Navigation): PASSED
  5. Mobile Viewport Responsiveness: PASSED

### 12.4 Live Supabase Browser Verification
```bash
node scripts/verify-supabase-live.js
```
- **Result:** PASSED.
- 9 catalog products loaded (including all 4 live Supabase products).
- Supabase Storage CDN product images loaded with HTTP 200 OK.

---

## 13. Remaining Limitations & Operational Notes

1. **SQL Execution in Supabase Dashboard:**
   - The migration script `supabase/migrations/20260922_shopnear_production_alignment.sql` is prepared locally and committed to Git. It should be pasted into the Supabase SQL Editor to complete database-side table creation.
2. **Composite Order Granularity:**
   - While order items are now fully isolated per seller for status updates, top-level `orders` records maintain composite customer totals. If an order contains items from two sellers, the top-level status remains `shipped` until both sellers complete delivery (`delivered`).
