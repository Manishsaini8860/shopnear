# ShopNear — Manual Supabase Setup & Deployment Checklist

> **Note for the Project Owner**:  
> As instructed, no remote database operations, migrations, or Supabase dashboard actions were performed automatically. All local code, routing, UI, and test suites are fully functioning with persistent local mock architecture.  
> Follow this step-by-step checklist when you are ready to connect ShopNear to your live remote Supabase project.

---

## Pre-Requisites
- A Supabase account at [https://supabase.com](https://supabase.com)
- Access to the Supabase Dashboard for your project

---

## Step 1: Project Credentials & Environment Variables

1. Open your project in the **Supabase Dashboard**.
2. Navigate to **Project Settings** (gear icon) → **API**.
3. Locate:
   - **Project URL** (e.g. `https://xyzproject.supabase.co`)
   - **anon public Key** (e.g. `eyJhbGciOi...`)
4. In your local project directory (`c:\ShopNear\ShopNear\ShopNear`), create a file named `.env`:
   ```bash
   cp .env.example .env
   ```
5. Paste your credentials into `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-actual-project-id.supabase.co
   VITE_SUPABASE_KEY=your-actual-anon-key
   ```
   > ⚠️ **Security Warning**: NEVER commit the `.env` file or paste your `service_role` key into frontend code. Only use the `anon` public key.

---

## Step 2: Database Schema & RLS Policies Migration

1. In the Supabase Dashboard, go to the **SQL Editor** tab.
2. Click **+ New query**.
3. Open the prepared SQL migration file located at:
   ```
   supabase/migrations/20260916_new_architecture.sql
   ```
4. Copy the entire contents of this file, paste into the SQL Editor, and click **Run**.
5. Verify that the following 14 tables are created under the `public` schema:
   - `profiles`
   - `seller_profiles`
   - `seller_documents`
   - `categories`
   - `products`
   - `product_reviews`
   - `wishlists`
   - `cart_items`
   - `orders`
   - `order_items`
   - `premium_plans`
   - `seller_promotions`
   - `admin_audit_logs`
   - `reports`
6. Verify that Row-Level Security (RLS) is enabled on all tables and the security helper functions (`is_admin()` and `is_approved_seller()`) are active.

---

## Step 3: Storage Buckets Configuration

1. In the Supabase Dashboard, click on **Storage**.
2. Verify or create the two required buckets:
   - **`product-images`**:
     - Public bucket: **Enabled (Checked)**
     - Allowed MIME types: `image/png`, `image/jpeg`, `image/webp`
     - Maximum file size: `5 MB`
   - **`seller-documents`**:
     - Public bucket: **Disabled (Unchecked - Private)**
     - Allowed MIME types: `image/*`, `application/pdf`
     - Maximum file size: `10 MB`
3. If not already applied by the migration script, apply the storage policies defined in Section 13 of `20260916_new_architecture.sql`.

---

## Step 4: Authentication Configuration

1. In the Supabase Dashboard, go to **Authentication** → **Providers**.
2. Ensure **Email** provider is enabled.
3. (Optional for local testing) In **Authentication** → **URL Configuration**, set Site URL to:
   ```
   http://localhost:5173
   ```
4. (Optional) Disable "Confirm email" if you wish users to sign in immediately without clicking confirmation links during staging/demo.

---

## Step 5: Initial Administrator Account Setup

Because there is **no public administrator registration** in ShopNear (to prevent unauthorized privilege escalation):
1. Sign up a new user through the application UI at `/signup/customer` (or invite via Supabase Dashboard Auth tab).
2. In the Supabase SQL Editor, promote that user to Administrator by running:
   ```sql
   update public.profiles
   set account_type = 'admin'
   where email = 'your-admin-email@example.com';
   ```
3. That user will now immediately have full access to `/admin`.

---

## Step 6: Switching from Local Mock Mode to Live Supabase

Once the database and environment variables are verified:
1. Open [`src/services/dataService.js`](file:///c:/ShopNear/ShopNear/ShopNear/src/services/dataService.js).
2. Change the pending indicator:
   ```javascript
   // From:
   isSupabasePending: true,
   // To:
   isSupabasePending: false,
   ```
3. The top banner will automatically dismiss, and calls will directly execute against your live Supabase database and storage buckets.

