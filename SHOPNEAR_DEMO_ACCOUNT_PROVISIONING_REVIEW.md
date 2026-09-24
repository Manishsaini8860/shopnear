# ShopNear — Demo Account Provisioning Script Review

**Date:** September 24, 2026  
**File Reviewed:** `supabase/migrations/20260924_shopnear_demo_accounts.sql`  
**Target Supabase Project:** `hrvtbobconpdiyxoenvn.supabase.co`  
**Execution Status:** ⚠️ **NOT EXECUTED AGAINST SUPABASE** (Static validation and code review only)

---

## 1. Executive Summary & Status

The demo account provisioning script `supabase/migrations/20260924_shopnear_demo_accounts.sql` has been completely revised and corrected. All 5 schema mismatches identified during the final audit—including non-existent columns on `public.profiles` (`user_id`, `mobile`, `address`, `shop_name`), non-existent columns on `public.seller_profiles` (`shop_description`, `business_category`, `contact_phone`, `whatsapp_number`, `shop_address`, `is_premium`), and the legacy seller UUID reference—have been eliminated.

Every column referenced in the updated script has been verified against the live OpenAPI/REST schema of the new Supabase project.

```text
==================================================
DEMO SCRIPT STATUS = READY
==================================================
```

---

## 2. Exact Changes Made to `20260924_shopnear_demo_accounts.sql`

| Area / Table | Original (Defective) State | Corrected (Verified) State | Rationale |
|---|---|---|---|
| **`public.profiles` Columns** | `user_id`, `email`, `full_name`, `mobile`, `account_type`, `address`, `shop_name`, `business_category` | `id`, `email`, `full_name`, `phone`, `account_type`, `seller_verification_status`, `seller_trust_level`, `updated_at` | Primary key is `id` referencing `auth.users(id)`. Phone column is `phone`. Extraneous columns removed. |
| **`public.profiles` Conflict Target** | `on conflict (user_id)` | `on conflict (id)` | Matches actual primary key constraint on `profiles`. |
| **`public.seller_profiles` Columns** | `user_id`, `shop_name`, `shop_description`, `business_category`, `contact_phone`, `whatsapp_number`, `shop_address`, `city`, `verification_status`, `trust_level`, `is_premium`, `premium_expires_at` | `user_id`, `shop_name`, `description`, `category`, `phone`, `address`, `city`, `state`, `pincode`, `verification_status`, `trust_level`, `updated_at` | Uses only columns present in `seller_profiles`. Non-existent columns completely removed. |
| **Legacy Seller UUID** | Inserted old UUID `1a343d17-ca85-405f-a21e-71f503cda338` | **REMOVED ENTIRELY** | Old seller UUID existed only in legacy database and caused foreign-key violation against `auth.users`. |
| **Admin Provisioning** | Inserted admin into `profiles(user_id, mobile, account_type)` | Inserted admin into `profiles(id, email, full_name, phone, account_type)` | Conforms strictly to valid `profiles` schema. |
| **Auth User Metadata** | Metadata used `"mobile"` key | Metadata uses `"phone"` and `"account_type"` | Synchronized with actual user profile attributes. |

---

## 3. Actual Schema Columns Used

### A. `public.profiles`
* `id` (`uuid`, primary key, foreign key to `auth.users.id`)
* `email` (`text`)
* `full_name` (`text`)
* `phone` (`text`)
* `account_type` (`text`)
* `seller_verification_status` (`text`)
* `seller_trust_level` (`text`)
* `updated_at` (`timestamptz`)

### B. `public.seller_profiles`
* `user_id` (`uuid`, foreign key to `auth.users.id`, unique)
* `shop_name` (`text`)
* `description` (`text`)
* `category` (`text`)
* `phone` (`text`)
* `address` (`text`)
* `city` (`text`)
* `state` (`text`)
* `pincode` (`text`)
* `verification_status` (`text`)
* `trust_level` (`text`)
* `updated_at` (`timestamptz`)

---

## 4. Auth Provisioning & Idempotency Architecture

The provisioning script operates inside an atomic `DO $$ ... END $$;` PL/pgSQL block:

```mermaid
flowchart TD
    Start["Execute DO Block"] --> CheckCustomer{"Customer Exists in auth.users?"}
    CheckCustomer -->|No| InsertCustomerAuth["Insert auth.users & identities"]
    CheckCustomer -->|Yes| UpdateCustomerAuth["Update password & metadata"]
    InsertCustomerAuth --> UpsertCustomerProfile["Upsert profiles on conflict (id)"]
    UpdateCustomerAuth --> UpsertCustomerProfile

    UpsertCustomerProfile --> CheckSeller{"Seller Exists in auth.users?"}
    CheckSeller -->|No| InsertSellerAuth["Insert auth.users & identities"]
    CheckSeller -->|Yes| UpdateSellerAuth["Update password & metadata"]
    InsertSellerAuth --> UpsertSellerProfile["Upsert profiles on conflict (id)"]
    UpdateSellerAuth --> UpsertSellerProfile

    UpsertSellerProfile --> UpsertSellerDetails["Upsert seller_profiles on conflict (user_id)"]
    UpsertSellerDetails --> CheckAdmin{"Admin Exists in auth.users?"}

    CheckAdmin -->|No| InsertAdminAuth["Insert auth.users & identities"]
    CheckAdmin -->|Yes| UpdateAdminAuth["Update password & metadata"]
    InsertAdminAuth --> UpsertAdminProfile["Upsert profiles on conflict (id)"]
    UpdateAdminAuth --> UpsertAdminProfile

    UpsertAdminProfile --> Done["Finish Transaction (Atomic Commit)"]
```

### Idempotency Guarantees:
1. **Existing User Detection:** Each account checks `select id into v_id from auth.users where lower(email) = ...`.
2. **Re-run Safety:** If the user already exists, it updates `encrypted_password`, ensures `email_confirmed_at` is set, and synchronizes metadata.
3. **Identity Safety:** Inspects `information_schema.columns` dynamically for `auth.identities` schema differences (`uuid` vs `text` ID, presence of `provider_id`) before inserting identity records with `on conflict do nothing`.
4. **Profile Upserts:** Uses `on conflict (id) do update` for `profiles` and `on conflict (user_id) do update` for `seller_profiles`.

---

## 5. Security & Isolation Considerations

1. **Password Hashing:** Uses `extensions.crypt('<password>', extensions.gen_salt('bf'))` matching standard Blowfish bcrypt hashing expected by GoTrue/Supabase Auth.
2. **No Escalation Bypass in App:** The script creates the admin account directly in database administrative context where `auth.uid()` is null, cleanly avoiding RLS while leaving user-facing signup escalation gates intact.
3. **Non-Destructive Execution:** The script contains **zero** `DROP`, `DELETE`, or `TRUNCATE` statements. It does not alter any existing user data, products, orders, categories, or audit logs.
4. **No Schema Modifications:** Does not alter table definitions, RLS policies, or storage configurations.

---

## 6. Accounts Configured by Script

| Role | Email | Password | Full Name | Phone | Initial Status |
|---|---|---|---|---|---|
| **Customer** | `customer@shopnear.local` | `CustomerPass123!` | Priya Verma | `9833445566` | Active Customer |
| **Seller** | `seller@shopnear.local` | `SellerPass123!` | Suresh Sharma | `9876543210` | Verified & Approved (`Sharma Electronics & Hardware`) |
| **Admin** | `admin@shopnear.local` | `AdminPass123!` | System Administrator | `9800000000` | Super Admin (`account_type = 'admin'`) |

---

## 7. Remaining Limitations

1. **Storage Buckets:**
   - The provisioning script creates auth accounts and profiles, but **does not create storage buckets**.
   - Storage buckets `product-images` (public) and `seller-documents` (private) must still be created via the Supabase Dashboard Storage menu.
2. **Product Catalog:**
   - The script provisions the approved seller `seller@shopnear.local` with a complete storefront profile.
   - Products can subsequently be added via the Seller Portal UI or seeded referencing the new seller's generated UUID and the 6 existing category UUIDs.

---

## 8. Verification Statement

> [!IMPORTANT]
> **NOT EXECUTED AGAINST SUPABASE.**  
> In compliance with strict user instructions, this script was validated via static SQL analysis and verified against the live PostgREST column schema. It has **NOT** been executed against the Supabase database.
