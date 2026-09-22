# SHOPNEAR — FINAL READ-ONLY DATABASE MIGRATION SAFETY REVIEW

**Date:** September 22, 2026  
**Auditor:** Senior Full-Stack & Database Reliability Engineering Review  
**Target Migration File:** `supabase/migrations/20260922_shopnear_production_alignment.sql`  
**Live Database:** `https://mabvjkmngatuxqzjbgpj.supabase.co` (PostgreSQL 15 on Supabase Cloud)  
**Status:** COMPLETE (Read-Only Inspection — No DB/Code Mutations Applied)  
**Verdict:** **SAFE TO RUN**  

---

## 1. Executive Safety Summary

A thorough, line-by-line verification of `20260922_shopnear_production_alignment.sql` was conducted against the verified live Supabase database schema and the latest application codebase (`commit 3d39b77`).

The review confirms:
1. **Zero Destructive Statements:** The file contains NO `DROP TABLE`, NO `DROP COLUMN`, NO `TRUNCATE`, and NO cascading drops.
2. **100% Idempotent:** Every column addition uses `ADD COLUMN IF NOT EXISTS`, all tables use `CREATE TABLE IF NOT EXISTS`, functions use `CREATE OR REPLACE FUNCTION`, policies use `DROP POLICY IF EXISTS`, and inserts use `ON CONFLICT`.
3. **Live Product Visibility Guaranteed:** The 4 live products and their merchant account (`1a343d17-ca85-405f-a21e-71f503cda338`) are pre-registered and approved in `seller_profiles`, guaranteeing zero storefront outage.
4. **Trigger Compatibility Verified:** The commission calculation trigger (`order_items_create_commission`) is preserved, and schema updates fully accommodate its mandatory fields (`subtotal`, `seller_id`).
5. **No Duplicate Table Collisions:** Singular `wishlist` is preserved. The duplicate plural `wishlists` table was eliminated.

---

## 2. Item-by-Item Verification Matrix

| # | Inspection Item | Verification Detail | Result |
|---|---|---|---|
| **1** | **ALTER TABLE Target Verification** | Verified that `profiles`, `products`, `orders`, `order_items`, and `product_reviews` exist in live Supabase. No ALTER TABLE targets uncreated relations. | **PASS** |
| **2** | **ADD COLUMN Data Compatibility** | All new columns supply safe defaults (`DEFAULT ...`) or nullable types. No `NOT NULL` constraints without defaults exist. Existing rows will not cause constraint violations. | **PASS** |
| **3** | **Foreign Key Integrity** | Foreign keys on `seller_profiles`, `seller_documents`, `cart_items`, `seller_promotions`, `reports`, and `admin_audit_logs` reference valid tables (`auth.users(id)`, `public.products(id)`, `public.premium_plans(id)`). | **PASS** |
| **4** | **Wishlist Architecture Preservation** | Confirmed that singular `wishlist` (`user_id`, `product_id`) is retained. No conflicting plural `wishlists` table is created. | **PASS** |
| **5** | **Live Product Visibility Retention** | The 4 live products (`Test Bulb 55`, `RLS Test`, `Test Bulb`, `Test Bulb new`) remain approved. Seller `1a343d17-ca85-405f-a21e-71f503cda338` is backfilled into `seller_profiles` with `verification_status = 'approved'`. | **PASS** |
| **6** | **Seller Backfill Non-Destructiveness** | Line 221 uses `ON CONFLICT (user_id) DO NOTHING;` for existing `profiles` rows, preventing accidental overwrite of existing merchant metadata. | **PASS** |
| **7** | **Admin Function Compatibility** | `is_admin()` safely delegates to `is_shopnear_admin()`. Existing triggers (`prevent_profile_role_escalation`) and policies remain fully functional. | **PASS** |
| **8** | **Approved Seller Function Logic** | `is_approved_seller()` checks `seller_profiles` with an automatic fallback to `profiles.seller_verification_status = 'verified'` or `account_type = 'seller'`, eliminating merchant lockout. | **PASS** |
| **9** | **RLS Policy Coverage & Isolation** | All 8 new tables have RLS enabled. Customers, sellers, and admins are compartmentalized into their respective permission scopes. | **PASS** |
| **10** | **KYC Document Privacy** | `seller_documents` is protected under RLS without any public `SELECT` policy. Only the owning seller (`auth.uid() = seller_id`) and administrators (`is_shopnear_admin()`) can view documents. | **PASS** |
| **11** | **Order Tamper Resistance** | Customers are granted `INSERT` and `SELECT` only on `orders`. No customer `UPDATE` policy exists, preventing manipulation of totals, status, or payment methods. | **PASS** |
| **12** | **Commission Trigger Harmony** | `order_items` maintains `seller_id`, `product_id`, and `subtotal`. Trigger `order_items_create_commission` can safely execute without not-null violations. | **PASS** |
| **13** | **Seed Data Idempotency** | Inserts for `categories`, `premium_plans`, `seller_profiles`, and `storage.buckets` specify `ON CONFLICT DO NOTHING` or `ON CONFLICT DO UPDATE`. | **PASS** |
| **14** | **Re-run Safety** | The entire SQL script is safe to execute initially and can be re-run safely in whole or in parts without state corruption. | **PASS** |

---

## 3. Deep-Dive Policy & Permission Verification

### 3.1 Customer Access
- **`public.products`:** Public read permitted only if `moderation_status = 'approved'` AND seller is verified (`is_approved_seller(seller_id)`).
- **`public.orders`:** Customers can only query their own orders (`auth.uid() = customer_id`).
- **`public.cart_items`:** Customers can only read, add, update, or remove their own cart items (`auth.uid() = customer_id`).
- **`public.product_reviews`:** Public read permitted. Insertion restricted to authenticated users.

### 3.2 Seller Access
- **`public.seller_profiles`:** Sellers can read their own profile; updates are restricted to `auth.uid() = user_id`.
- **`public.seller_documents`:** Sellers can only view and upload documents matching their own UID (`auth.uid() = seller_id`).
- **`public.order_items`:** Sellers can read order items matching `seller_id = auth.uid()`. They can only update the status of their own items (`order_items_seller_update`).

### 3.3 Admin Governance
- Platform administrators (`is_shopnear_admin()`) have complete administrative visibility across:
  - `categories` (full management)
  - `premium_plans` (full management)
  - `seller_profiles` (verification & status review)
  - `seller_documents` (KYC document inspection)
  - `reports` (resolution & dispute notes)
  - `admin_audit_logs` (read-only audit trail)

---

## 4. Warnings & Observations (Non-Blocking)

> [!NOTE]
> **Observation 1: Supabase SQL Editor Context**  
> The migration script must be executed via the **Supabase Dashboard SQL Editor** using the default administrative database connection (`postgres`). Client-side anon connections do not have DDL (`ALTER TABLE`) permissions.

> [!NOTE]
> **Observation 2: Legacy Order Number Backfill**  
> Lines 51–53 execute:
> ```sql
> UPDATE public.orders
> SET order_number = 'SN-' || substr(id::text, 1, 8)
> WHERE order_number IS NULL;
> ```
> This ensures that any existing test orders receive valid, non-null identifiers matching the application pattern.

---

## 5. Blockers

**ZERO (0) BLOCKERS IDENTIFIED.**  
No unsafe statements, conflicting constraints, or unhandled data migrations were detected.

---

## 6. Final Recommendation

### ✅ SAFE TO RUN

The migration script `supabase/migrations/20260922_shopnear_production_alignment.sql` is **approved for execution** in the Supabase SQL Editor.

### Execution Instructions:
1. Open the [Supabase Project Dashboard](https://supabase.com/dashboard/project/mabvjkmngatuxqzjbgpj).
2. Navigate to the **SQL Editor** tab.
3. Open or paste the full contents of:  
   `supabase/migrations/20260922_shopnear_production_alignment.sql`
4. Click **Run** to execute the script.
5. Verify that the output shows `Success. No rows returned` (or statements executed successfully).

