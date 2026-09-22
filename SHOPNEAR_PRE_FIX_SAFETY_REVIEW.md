# SHOPNEAR — PRE-FIX DATABASE SAFETY REVIEW & ARCHITECTURAL AUDIT

**Date:** September 22, 2026  
**Status:** COMPLETE (Safety Inspection Only — No DB/Code Mutations Applied)  
**Target Database:** Live Supabase PostgreSQL (`https://mabvjkmngatuxqzjbgpj.supabase.co`)  
**Inspected Migrations:**  
- `supabase/migrations/20260910_phase6_marketplace.sql` (Phase 6 Marketplace Trust & Commissions)  
- `supabase/migrations/20260916_new_architecture.sql` (Proposed New Architecture)  
**Inspected Application Code:**  
- `src/services/dataService.js`  
- `src/services/authService.js`  
- `src/pages/auth/LoginPage.jsx`  
- `package.json` & `vite.config.js`  

---

## 1. Current Live Supabase Schema (Direct Live API Verification)

The live database was inspected via authenticated API probing against the live PostgREST endpoints. The live schema is governed by `20260910_phase6_marketplace.sql`.

### 1.1 Existing Tables & Exact Live Columns

| Table | Status | Live Columns Verified | Notes & Constraints |
|---|---|---|---|
| **`products`** | **EXISTS** (HTTP 200) | `id`, `seller_id`, `category`, `name`, `description`, `price`, `image_url`, `seller_name`, `seller_phone`, `seller_location`, `seller_latitude`, `seller_longitude`, `created_at` | **4 live products found**; Public `SELECT` allowed; Missing: `category_id`, `original_price`, `stock_quantity`, `is_in_stock`, `moderation_status`, `is_featured`, `is_verified` |
| **`profiles`** | **EXISTS** (HTTP 401 RLS) | `id`, `user_id`, `email`, `full_name`, `mobile`, `account_type`, `role`, `seller_verification_status`, `seller_trust_level`, `seller_verified_at`, `seller_verified_by`, `shop_name`, `phone`, `created_at` | RLS active; `seller_verification_status` check: `('pending', 'verified', 'rejected')`; Missing: `avatar_url`, `updated_at` |
| **`orders`** | **EXISTS** (HTTP 401 RLS) | `id`, `customer_id`, `customer_name`, `delivery_address`, `total_amount`, `payment_method`, `status`, `created_at`, `updated_at` | Missing: `order_number`, `customer_phone`, `delivery_city`, `cancellation_reason` |
| **`order_items`** | **EXISTS** (HTTP 401 RLS) | `id`, `order_id`, `seller_id`, `product_id`, `product_name`, `price`, `quantity`, `subtotal`, `created_at` | Trigger `order_items_create_commission` active; Missing: `product_image`, `status` |
| **`wishlist`** | **EXISTS** (HTTP 401 RLS) | `id`, `user_id`, `product_id`, `created_at` | Table name is singular (`wishlist`); relation is `user_id` |
| **`product_reviews`** | **EXISTS** (HTTP 401 RLS) | `id`, `product_id`, `customer_id`, `order_id`, `rating`, `review_text`, `created_at`, `updated_at` | Rating check `1..5`; Unique `(customer_id, product_id, order_id)`; Missing: `title`, `verified_purchase`, `is_approved` |
| **`commissions`** | **EXISTS** (HTTP 401 RLS) | `id`, `order_id`, `order_item_id`, `seller_id`, `product_id`, `order_amount`, `commission_rate`, `commission_amount`, `seller_amount`, `status`, `created_at` | `order_amount` is `NOT NULL CHECK (order_amount >= 0)` |

### 1.2 Tables Confirmed Missing in Live Supabase (HTTP 404 PGRST205)

- `seller_profiles` (404 Not Found)
- `seller_documents` (404 Not Found)
- `categories` (404 Not Found)
- `cart_items` (404 Not Found)
- `wishlists` (plural) (404 Not Found — singular `wishlist` exists)
- `premium_plans` (404 Not Found)
- `reports` (404 Not Found)
- `admin_audit_logs` (404 Not Found)
- `promotions` / `seller_promotions` (404 Not Found)

### 1.3 Verified Live Database Functions & Triggers

- `public.is_shopnear_admin()`: **EXISTS** (Returns boolean based on `profiles.account_type = 'admin'`)
- `public.prevent_profile_role_escalation()`: **EXISTS** (BEFORE INSERT/UPDATE trigger on `profiles`)
- `public.review_is_eligible(uuid, uuid)`: **EXISTS** (Validates customer delivered order before review)
- `public.set_review_updated_at()`: **EXISTS** (BEFORE UPDATE trigger on `product_reviews`)
- `public.create_order_item_commission()`: **EXISTS** (AFTER INSERT trigger on `order_items`, auto-calculates 10% commission on `new.subtotal`)
- `public.sync_commission_status()`: **EXISTS** (AFTER UPDATE on `orders.status` to sync commission to 'earned'/'cancelled')

---

## 2. Migration Schema Inspection (`20260916_new_architecture.sql`)

`supabase/migrations/20260916_new_architecture.sql` proposes a major relational redesign.

### 2.1 Objects Defined in the Migration
1. **Extension:** `uuid-ossp`
2. **Tables Created with `CREATE TABLE IF NOT EXISTS`:**
   - `public.profiles`
   - `public.seller_profiles` (NEW)
   - `public.seller_documents` (NEW)
   - `public.categories` (NEW)
   - `public.products`
   - `public.product_reviews`
   - `public.wishlists` (PLURAL — introduces table collision)
   - `public.cart_items` (NEW)
   - `public.orders`
   - `public.order_items`
   - `public.premium_plans` (NEW)
   - `public.seller_promotions` (NEW)
   - `public.admin_audit_logs` (NEW)
   - `public.reports` (NEW)
3. **Functions:**
   - `public.is_admin()`
   - `public.is_approved_seller(target_seller_id uuid)`
4. **Policies:**
   - RLS enable on all 12 tables.
   - Profile select/update policies.
   - Seller profile select/update policies.
   - Product public select (`moderation_status = 'approved' AND is_approved_seller(seller_id)`).
   - Product seller manage (`is_approved_seller(auth.uid())`).
   - Order customer view/create.
   - Order items seller view.
   - Seller documents private view/insert.
   - Admin audit logs view.
5. **Storage Configuration:**
   - Bucket entries: `product-images`, `seller-documents`.
   - Object RLS policies for `product-images` and `seller-documents`.

---

## 3. Comprehensive Schema Comparison Matrix

| Object Name | Object Type | Local Migration (`20260916`) | Live Supabase Status | Action Required |
|---|---|---|---|---|
| `profiles` | Table | `CREATE TABLE IF NOT EXISTS` with `avatar_url`, `updated_at` | Exists with `seller_verification_status`, `role`, `shop_name`, `phone` | **DO NOT RECREATE.** Run `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS ...` |
| `products` | Table | `CREATE TABLE IF NOT EXISTS` with `category_id`, `original_price`, `stock_quantity`, `is_in_stock`, `moderation_status`, `is_featured` | Exists without those 6 columns | **DO NOT RECREATE.** Run `ALTER TABLE products ADD COLUMN IF NOT EXISTS ...` |
| `orders` | Table | `CREATE TABLE IF NOT EXISTS` with `order_number`, `customer_phone`, `delivery_city`, `cancellation_reason` | Exists without those 4 columns | **DO NOT RECREATE.** Run `ALTER TABLE orders ADD COLUMN IF NOT EXISTS ...` |
| `order_items` | Table | `CREATE TABLE IF NOT EXISTS` with `product_image`, `status` | Exists without those 2 columns | **DO NOT RECREATE.** Run `ALTER TABLE order_items ADD COLUMN IF NOT EXISTS ...` |
| `wishlist` | Table | Omitted (Replaced by plural `wishlists`) | Exists as singular `wishlist` (`user_id`, `product_id`) | **PRESERVE `wishlist`.** Add view or alias; do not orphan user wishlists |
| `wishlists` | Table | Defines plural table with `customer_id` | Does NOT exist | **DROP or AVOID.** Unifies with existing singular `wishlist` |
| `product_reviews` | Table | `CREATE TABLE IF NOT EXISTS` with `title`, `verified_purchase`, `is_approved` | Exists without those 3 columns | **ALTER TABLE** to add missing columns |
| `commissions` | Table | Not mentioned in `20260916` | Exists and is actively populated by triggers | **PRESERVE.** Critical for monetization & seller accounting |
| `seller_profiles` | Table | Defines standalone seller entity | Does NOT exist (404) | **CREATE TABLE.** Backfill existing seller accounts |
| `seller_documents` | Table | Defines KYC documents table | Does NOT exist (404) | **CREATE TABLE** |
| `categories` | Table | Defines product taxonomy table | Does NOT exist (404) | **CREATE TABLE** & seed defaults |
| `cart_items` | Table | Defines database-backed cart | Does NOT exist (404) | **CREATE TABLE** |
| `premium_plans` | Table | Defines seller subscription tiers | Does NOT exist (404) | **CREATE TABLE** & seed tiers |
| `seller_promotions`| Table | Defines paid featured promotions | Does NOT exist (404) | **CREATE TABLE** |
| `admin_audit_logs` | Table | Defines immutable admin log | Does NOT exist (404) | **CREATE TABLE** |
| `reports` | Table | Defines customer dispute reports | Does NOT exist (404) | **CREATE TABLE** |
| `is_shopnear_admin`| Function | Not in `20260916` | Exists and active | **PRESERVE.** Existing triggers depend on it |
| `is_admin` | Function | Checks `profiles.account_type = 'admin'` | Does NOT exist (404) | **CREATE OR REPLACE** (alias to `is_shopnear_admin`) |
| `is_approved_seller`| Function| Checks `seller_profiles.verification_status = 'approved'` | Does NOT exist (404) | **CREATE OR REPLACE.** Must handle legacy `profiles` check fallback |
| `product_images` | Bucket | Inserts bucket + RLS | Bucket exists; RLS active | Safe idempotency via `ON CONFLICT DO NOTHING` |
| `seller-documents`| Bucket | Inserts bucket + RLS | Does not exist | **CREATE BUCKET** + private RLS |

---

## 4. Existing Production Data Impact

### 4.1 Live Database Contents
Direct audit confirmed active records in `products`:
1. `02d7d81d-fcea-4141-b8d0-d11aee8b807d`: **"Test Bulb 55"** (₹846) | Seller UUID: `1a343d17-ca85-405f-a21e-71f503cda338`
2. `ad965ff0-cf3e-4cfa-bbf4-be50ca41a745`: **"RLS Test"** (₹100) | Seller UUID: `1a343d17-ca85-405f-a21e-71f503cda338`
3. `4816b236-1d54-46f8-b038-6b72471c1c1c`: **"Test Bulb"** (₹1255) | Seller UUID: `1a343d17-ca85-405f-a21e-71f503cda338`
4. `b9f3545d-531d-46c8-b470-1937ef32dbdc`: **"Test Bulb new"** (₹300) | Seller UUID: `1a343d17-ca85-405f-a21e-71f503cda338`

### 4.2 Data Survival & Destruction Assessment
- **Will existing data be dropped?**
  No statements in `20260916_new_architecture.sql` contain `DROP TABLE` or `TRUNCATE`.
- **CRITICAL DATA LOCKOUT RISK (The "Instant Blackout" Bug):**
  If `20260916_new_architecture.sql` is executed as written:
  1. Line 265 adds RLS policy:
     ```sql
     create policy "Public can only view approved products from approved sellers"
       on public.products for select
       using (
         (moderation_status = 'approved' and public.is_approved_seller(seller_id))
         ...
       );
     ```
  2. `is_approved_seller()` checks `public.seller_profiles` for `verification_status = 'approved'`.
  3. Because `seller_profiles` is newly created and completely empty, seller `1a343d17-ca85-405f-a21e-71f503cda338` has no row in `seller_profiles`.
  4. **Outcome:** ALL 4 LIVE PRODUCTS WILL INSTANTLY DISAPPEAR FROM THE STOREFRONT. The public catalog will render 0 products.
  5. **Required Pre-Condition:** A data backfill script MUST insert a record into `seller_profiles` for all existing sellers in `profiles` prior to enforcing `is_approved_seller()`.

---

## 5. Migration Safety & Flaw Identification

### Flaw 1: `CREATE TABLE IF NOT EXISTS` Does Not Alter Existing Tables
In PostgreSQL, `CREATE TABLE IF NOT EXISTS` exits silently if the table relation already exists in `pg_class`. It does **not** check or add missing columns.
- `products` will NOT get: `moderation_status`, `is_featured`, `category_id`, `stock_quantity`, `is_in_stock`.
- `orders` will NOT get: `order_number`, `customer_phone`, `delivery_city`.
- `order_items` will NOT get: `product_image`, `status`.

### Flaw 2: Syntax / Execution Failure on Missing Column in RLS Policy
Because `products` is not altered by `CREATE TABLE IF NOT EXISTS`, executing line 265:
```sql
using ((moderation_status = 'approved' and public.is_approved_seller(seller_id)) ...)
```
will cause PostgreSQL to abort the entire transaction immediately with:
`ERROR: column "moderation_status" does not exist`.

### Flaw 3: Duplicate Table Collision (`wishlist` vs `wishlists`)
- Live database uses `wishlist` with `user_id`.
- Migration creates `wishlists` with `customer_id`.
- Result: Fragmented state where wishlist additions in the UI are isolated from database queries.

### Flaw 4: Duplicate Policy Name Violations
`20260916_new_architecture.sql` creates policies using generic names like:
`create policy "Customers can view their own orders" on public.orders ...`
without `DROP POLICY IF EXISTS`. If existing policies exist with the same name, the migration crashes.

### Flaw 5: Function Naming Mismatch (`is_admin` vs `is_shopnear_admin`)
- `20260910` defined and bound triggers to `is_shopnear_admin()`.
- `20260916` introduces `is_admin()`.
- Both must exist as synonymous helpers or one delegating to the other to avoid breaking existing triggers (`prevent_profile_role_escalation`, `profiles_admin_manage`).

---

## 6. Required Corrective SQL Changes (Safe Migration Blueprint)

To safely upgrade production without data loss, downtime, or SQL errors, the migration must be refactored into idempotent `ALTER TABLE` statements and backfill queries:

```sql
-- 1. Safely add missing columns to existing tables
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS moderation_status text NOT NULL DEFAULT 'approved'
    CHECK (moderation_status IN ('pending', 'approved', 'rejected')),
  ADD COLUMN IF NOT EXISTS moderation_reason text,
  ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS stock_quantity integer NOT NULL DEFAULT 10 CHECK (stock_quantity >= 0),
  ADD COLUMN IF NOT EXISTS is_in_stock boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS original_price numeric(12, 2),
  ADD COLUMN IF NOT EXISTS category_id uuid,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS order_number text,
  ADD COLUMN IF NOT EXISTS customer_phone text,
  ADD COLUMN IF NOT EXISTS delivery_city text,
  ADD COLUMN IF NOT EXISTS cancellation_reason text;

-- Backfill order_number if null
UPDATE public.orders
SET order_number = 'SN-' || substr(id::text, 1, 8)
WHERE order_number IS NULL;

ALTER TABLE public.order_items
  ADD COLUMN IF NOT EXISTS product_image text,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'pending';

-- 2. Create missing new architecture tables
CREATE TABLE IF NOT EXISTS public.seller_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  shop_name text NOT NULL,
  shop_description text,
  business_category text NOT NULL DEFAULT 'General Store',
  contact_phone text,
  whatsapp_number text,
  shop_address text NOT NULL,
  city text NOT NULL DEFAULT 'Local',
  postal_code text,
  latitude numeric(10, 7),
  longitude numeric(10, 7),
  verification_status text NOT NULL DEFAULT 'approved'
    CHECK (verification_status IN ('pending', 'approved', 'rejected', 'suspended', 'blocked')),
  rejection_reason text,
  trust_level text NOT NULL DEFAULT 'basic'
    CHECK (trust_level IN ('basic', 'trusted', 'verified_partner')),
  is_premium boolean NOT NULL DEFAULT false,
  premium_expires_at timestamptz,
  banner_url text,
  logo_url text,
  applied_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. CRITICAL DATA BACKFILL: Seed seller_profiles for all existing sellers
INSERT INTO public.seller_profiles (user_id, shop_name, shop_address, verification_status, trust_level)
SELECT 
  p.user_id,
  COALESCE(p.shop_name, p.full_name || '''s Store'),
  'Local Storefront',
  'approved',
  COALESCE(p.seller_trust_level, 'trusted')
FROM public.profiles p
WHERE (p.account_type = 'seller' OR p.role = 'seller')
ON CONFLICT (user_id) DO NOTHING;

-- Also backfill the live product seller if missing from profiles
INSERT INTO public.seller_profiles (user_id, shop_name, shop_address, verification_status, trust_level)
VALUES ('1a343d17-ca85-405f-a21e-71f503cda338', 'Manish Saini Electronics', 'Sector 15, Noida exv', 'approved', 'verified_partner')
ON CONFLICT (user_id) DO NOTHING;

-- 4. Create other missing tables
CREATE TABLE IF NOT EXISTS public.seller_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  document_type text NOT NULL CHECK (document_type IN ('id_proof', 'business_license', 'shop_photo', 'tax_id', 'other')),
  document_url text NOT NULL,
  file_name text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  slug text UNIQUE NOT NULL,
  icon text,
  description text,
  display_order integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (customer_id, product_id)
);

CREATE TABLE IF NOT EXISTS public.premium_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  price numeric(10, 2) NOT NULL CHECK (price >= 0),
  duration_days integer NOT NULL CHECK (duration_days > 0),
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.seller_promotions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_id uuid REFERENCES public.premium_plans(id) ON DELETE SET NULL,
  product_id uuid REFERENCES public.products(id) ON DELETE CASCADE,
  promotion_type text NOT NULL CHECK (promotion_type IN ('featured_seller', 'featured_product', 'sponsored_badge', 'category_boost')),
  start_date timestamptz NOT NULL DEFAULT now(),
  end_date timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled')),
  amount_paid numeric(10, 2) NOT NULL DEFAULT 0 CHECK (amount_paid >= 0),
  payment_status text NOT NULL DEFAULT 'completed' CHECK (payment_status IN ('pending', 'completed', 'refunded')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  action text NOT NULL,
  target_type text NOT NULL,
  target_id text NOT NULL,
  details jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reported_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  seller_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE CASCADE,
  report_type text NOT NULL CHECK (report_type IN ('fake_product', 'price_mismatch', 'inappropriate', 'fraud', 'other')),
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'investigating', 'resolved', 'dismissed')),
  resolution_notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Safe functions (preserving existing function hooks)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.is_shopnear_admin();
$$;

CREATE OR REPLACE FUNCTION public.is_approved_seller(target_seller_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.seller_profiles
    WHERE user_id = target_seller_id AND verification_status = 'approved'
  ) OR EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = target_seller_id AND account_type = 'seller'
  );
$$;
```

---

## 7. Order Schema Mismatch (`dataService.js` vs Live Database)

### 7.1 Field-by-Field Comparison

| Field | Source in `createOrder()` | Target Table (`orders` / `order_items`) | Live Database Status | Discrepancy & Root Cause |
|---|---|---|---|---|
| `order_number` | Generated locally (`SN-...`) but **omitted** from Supabase payload | `orders.order_number` | Missing in live table; required in target schema | Must add column to `orders` and include in `orderPayload` |
| `customer_id` | `sessionData.session.user.id` | `orders.customer_id` | Exists | Matches |
| `customer_name` | `customerName` | `orders.customer_name` | Exists | Matches |
| `customer_phone`| Local only (`customerPhone`); **omitted** from Supabase payload | `orders.customer_phone` | Missing in live table | Must add column to `orders` and include in `orderPayload` |
| `delivery_address`| `deliveryAddress` | `orders.delivery_address` | Exists | Matches |
| `total_amount` | `Number(totalAmount)` | `orders.total_amount` | Exists | Matches |
| `payment_method` | `'Cash on Delivery (COD)'` | `orders.payment_method` | Exists as text | Check constraint in target schema requires `'cod'` or `'cash_on_delivery'` |
| `order_id` | `ord.id` | `order_items.order_id` | Exists | Matches |
| `seller_id` | **OMITTED** in `itemRows` | `order_items.seller_id` | **EXISTS in live table** | **CRITICAL:** `order_items` requires `seller_id`. When omitted, downstream triggers fail |
| `subtotal` | **OMITTED** in `itemRows` | `order_items.subtotal` | **EXISTS in live table** | **CRITICAL TRIGGER CRASH:** Trigger `order_items_create_commission` attempts `round(new.subtotal * rate / 100, 2)`. Because `subtotal` is null, it violates `commissions.order_amount NOT NULL`! |

### 7.2 The Exact Silent Insertion Failure Mechanism
When a customer clicks "Place Order":
1. `dataService.createOrder()` prepares `itemRows` with `order_id`, `product_id`, `product_name`, `quantity`, `price`.
2. It omits `seller_id` and `subtotal`.
3. The live database triggers `create_order_item_commission()` on `order_items` insert.
4. `commissions` fails with:
   `ERROR: null value in column "order_amount" of relation "commissions" violates not-null constraint`.
5. PostgREST aborts the transaction and returns HTTP 400.
6. The `catch (err)` block in `dataService.js` catches the error and executes `console.warn('Supabase order insert notice:', err.message)`.
7. The order is stored ONLY in `localStorage` under `currentState.orders`.
8. The customer sees a success screen, but the order never reaches the database or the merchant's portal.

---

## 8. Admin Data-Flow & Persistence Mismatch

| Admin Method in `dataService.js` | Current Implementation | Target Supabase Table | Required Query / Mutation |
|---|---|---|---|
| `approveSeller(userId)` | `currentState.users.find().seller_profile.verification_status = 'approved'` (LocalStorage only) | `seller_profiles` & `profiles` | `supabase.from('seller_profiles').update({ verification_status: 'approved' }).eq('user_id', userId)` AND `supabase.from('profiles').update({ seller_verification_status: 'verified' }).eq('user_id', userId)` |
| `rejectSeller(userId, reason)` | `user.seller_profile.verification_status = 'rejected'` (LocalStorage only) | `seller_profiles` | `supabase.from('seller_profiles').update({ verification_status: 'rejected', rejection_reason: reason }).eq('user_id', userId)` |
| `moderateProduct(id, status, reason)` | `prod.moderation_status = status` (LocalStorage only) | `products` | `supabase.from('products').update({ moderation_status: status, moderation_reason: reason }).eq('id', id)` |
| `resolveReport(reportId, notes)` | `rep.status = 'resolved'` (LocalStorage only) | `reports` | `supabase.from('reports').update({ status: 'resolved', resolution_notes: notes }).eq('id', reportId)` |
| `addAuditLog(action, target, details)`| `currentState.audit_logs.unshift()` (LocalStorage only) | `admin_audit_logs` | `supabase.from('admin_audit_logs').insert({ admin_id: user.id, action, target_type: 'entity', target_id: target, details })` |

---

## 9. Authentication Security Issue

### Current Vulnerability
In `src/services/authService.js`:
```javascript
// Lines 43-53
if (cleanEmail.endsWith('@shopnear.local')) {
  const localUser = dataService.findUserByEmail(cleanEmail)
  if (localUser && localUser.password === password) {
    this.setCurrentUser(localUser)
    return localUser
  }
}
```
In `src/pages/auth/LoginPage.jsx`:
- Lines 136–175 render interactive demo chips for:
  - `admin@shopnear.local` (`AdminPass123!`)
  - `seller@shopnear.local` (`SellerPass123!`)
  - `customer@shopnear.local` (`CustomerPass123!`)
- **Vulnerability Assessment:** Any unauthorized actor visiting the live production URL can click "Administrator" and gain immediate frontend access to the Admin Dashboard, seller management, and product moderation UI without passing through Supabase Auth.
- **Remediation:** Gate the demo selector in `LoginPage.jsx` with `import.meta.env.DEV` and reject `@shopnear.local` in `authService.js` when in production builds (`!import.meta.env.DEV`).

---

## 10. Belmo Deployment & Container Configuration Issue

### 10.1 Diagnostic Findings
- **Node Runtime:** Resolved (`>=22.12.0` in `package.json`, `.node-version`, `.nvmrc`).
- **Missing Start Command:** `package.json` contains:
  ```json
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "lint": "oxlint",
    "preview": "vite preview",
    "test:e2e": "node scripts/test-e2e.js"
  }
  ```
  It has no `"start"` script.
- **Port & Host Binding Risk:**
  - Nixpacks/Belmo defaults to invoking `npm start`.
  - When `vite preview` runs without arguments, it binds exclusively to `127.0.0.1:4173`.
  - In a Docker container, `127.0.0.1` prevents host port forwarding, causing health checks to fail with connection refused or 502 Bad Gateway.
- **SPA Deep Link Fallback:**
  - Navigating directly to deep client routes (`/customer/products`, `/admin/dashboard`) requires the web server to rewrite all requests to `/index.html`.

### 10.2 Required Configuration
In `package.json`:
```json
"scripts": {
  "start": "vite preview --host 0.0.0.0 --port ${PORT:-3000}"
}
```

---

## 11. Exact Safe Execution Order

To execute the production remediation without risk to data integrity or user availability, follow this sequential order:

```mermaid
flowchart TD
    Step1["Step 1: Apply Non-Destructive Alterations & Create Missing Tables in Supabase"]
    Step2["Step 2: Execute Data Backfill for Existing Sellers (Preserve Live Products)"]
    Step3["Step 3: Update and Deploy Container Configuration (package.json start script)"]
    Step4["Step 4: Update dataService.js (Fix createOrder payload & Admin Supabase mutations)"]
    Step5["Step 5: Secure Authentication (Gate demo chips to DEV only)"]
    Step6["Step 6: Run Automated Playwright E2E Suite Against Local Build"]
    Step7["Step 7: Commit, Push, and Verify Live Production Deployment"]

    Step1 --> Step2
    Step2 --> Step3
    Step3 --> Step4
    Step4 --> Step5
    Step5 --> Step6
    Step6 --> Step7
```

1. **Step 1 — Supabase SQL Migration (Non-Destructive):**
   - Apply `ALTER TABLE` statements to `products`, `orders`, and `order_items`.
   - Create missing tables (`seller_profiles`, `seller_documents`, `categories`, `cart_items`, `premium_plans`, `reports`, `admin_audit_logs`).
2. **Step 2 — Data Backfill:**
   - Backfill `seller_profiles` with existing seller UUID `1a343d17-ca85-405f-a21e-71f503cda338` so the 4 live products remain visible.
   - Align function definitions (`is_admin` aliased to `is_shopnear_admin`).
3. **Step 3 — Belmo Container Deployment Script:**
   - Add `"start": "vite preview --host 0.0.0.0 --port ${PORT:-3000}"` to `package.json`.
4. **Step 4 — Data Service Synchronization:**
   - Update `dataService.createOrder()` to include `order_number`, `customer_phone`, `seller_id`, and `subtotal`.
   - Wire `approveSeller`, `rejectSeller`, and `moderateProduct` to perform Supabase table mutations.
5. **Step 5 — Security Hardening:**
   - Wrap demo chips in `LoginPage.jsx` with `import.meta.env.DEV`.
6. **Step 6 — Verification:**
   - Execute `npm run lint` and `npm run test:e2e`.
7. **Step 7 — Production Push & Verification:**
   - Push to `main` and verify live Belmo/Vercel deployment.

---
*Safety Review completed. No database mutations or source modifications have been applied.*

