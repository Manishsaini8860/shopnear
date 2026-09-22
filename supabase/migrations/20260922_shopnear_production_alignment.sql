-- ==============================================================================
-- ShopNear: Production Database Alignment & Incremental Safety Migration
-- File: supabase/migrations/20260922_shopnear_production_alignment.sql
-- Date: 2026-09-22
-- Purpose:
--   1. Safely add missing columns to existing live tables (products, orders, order_items, profiles, product_reviews).
--   2. Create missing new-architecture tables (seller_profiles, seller_documents, categories, cart_items, premium_plans, reports, admin_audit_logs, seller_promotions).
--   3. Preserve existing production products and backfill seller_profiles for seller 1a343d17-ca85-405f-a21e-71f503cda338.
--   4. Provide safe compatibility functions (is_admin aliasing is_shopnear_admin; is_approved_seller with legacy fallback).
--   5. Establish robust, non-breaking Row Level Security (RLS) policies.
-- ==============================================================================

-- 1. EXTENSIONS
create extension if not exists "uuid-ossp";

-- ==============================================================================
-- 2. ALTER EXISTING LIVE TABLES (IDEMPOTENT COLUMN ADDITIONS)
-- ==============================================================================

-- 2.1 PROFILES
alter table public.profiles
  add column if not exists avatar_url text,
  add column if not exists updated_at timestamptz not null default now();

-- 2.2 PRODUCTS
alter table public.products
  add column if not exists moderation_status text not null default 'approved'
    check (moderation_status in ('pending', 'approved', 'rejected')),
  add column if not exists moderation_reason text,
  add column if not exists is_featured boolean not null default false,
  add column if not exists stock_quantity integer not null default 10 check (stock_quantity >= 0),
  add column if not exists is_in_stock boolean not null default true,
  add column if not exists original_price numeric(12, 2),
  add column if not exists category_id uuid,
  add column if not exists updated_at timestamptz not null default now();

-- Ensure all existing live products remain active and approved
update public.products
set moderation_status = 'approved',
    is_in_stock = true
where moderation_status is null;

-- 2.3 ORDERS
alter table public.orders
  add column if not exists order_number text,
  add column if not exists customer_phone text,
  add column if not exists delivery_city text,
  add column if not exists cancellation_reason text;

-- Backfill order_number for existing records if null
update public.orders
set order_number = 'SN-' || substr(id::text, 1, 8)
where order_number is null;

create index if not exists orders_order_number_idx on public.orders(order_number);

-- 2.4 ORDER_ITEMS
alter table public.order_items
  add column if not exists product_image text,
  add column if not exists status text not null default 'pending';

-- 2.5 PRODUCT_REVIEWS
alter table public.product_reviews
  add column if not exists title text,
  add column if not exists verified_purchase boolean not null default false,
  add column if not exists is_approved boolean not null default true;

-- ==============================================================================
-- 3. CREATE MISSING NEW ARCHITECTURE TABLES
-- ==============================================================================

-- 3.1 SELLER PROFILES
create table if not exists public.seller_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references auth.users(id) on delete cascade,
  shop_name text not null,
  shop_description text,
  business_category text not null default 'General Store',
  contact_phone text,
  whatsapp_number text,
  shop_address text not null,
  city text not null default 'Local',
  postal_code text,
  latitude numeric(10, 7),
  longitude numeric(10, 7),
  verification_status text not null default 'approved'
    check (verification_status in ('pending', 'approved', 'rejected', 'suspended', 'blocked')),
  rejection_reason text,
  trust_level text not null default 'basic'
    check (trust_level in ('basic', 'trusted', 'verified_partner')),
  is_premium boolean not null default false,
  premium_expires_at timestamptz,
  banner_url text,
  logo_url text,
  applied_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3.2 SELLER VERIFICATION DOCUMENTS (Private)
create table if not exists public.seller_documents (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id) on delete cascade,
  document_type text not null check (document_type in ('id_proof', 'business_license', 'shop_photo', 'tax_id', 'other')),
  document_url text not null,
  file_name text,
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  created_at timestamptz not null default now()
);

-- 3.3 CATEGORIES
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  slug text unique not null,
  icon text,
  description text,
  display_order integer default 0,
  created_at timestamptz not null default now()
);

-- Seed default categories if empty
insert into public.categories (name, slug, icon, description, display_order)
values
  ('Electronics', 'electronics', 'Zap', 'LED Bulbs, inverters, smart gadgets, and appliances', 1),
  ('Groceries', 'groceries', 'ShoppingBag', 'Daily essentials, organic grains, spices, and pulses', 2),
  ('Hardware', 'hardware', 'Wrench', 'Tools, electricals, sanitary ware, and maintenance fixtures', 3),
  ('Mobiles', 'mobiles', 'Smartphone', 'Smartphones, cases, screen guards, and chargers', 4),
  ('Fashion', 'fashion', 'Shirt', 'Local garments, footwear, and accessories', 5),
  ('Home & Kitchen', 'home-kitchen', 'Coffee', 'Cookware, utility items, and home decor', 6)
on conflict (slug) do nothing;

-- 3.4 CART ITEMS (Database-backed cart support)
create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (customer_id, product_id)
);

-- 3.5 PREMIUM MONETIZATION PLANS
create table if not exists public.premium_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(10, 2) not null check (price >= 0),
  duration_days integer not null check (duration_days > 0),
  features jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Seed initial plans if empty
insert into public.premium_plans (name, description, price, duration_days, features, is_active)
values
  ('Neighborhood Starter', 'Basic merchant storefront listing in local search results', 0.00, 365, '["Standard search listing", "COD order processing", "Basic store profile"]'::jsonb, true),
  ('Growth Partner', 'Featured placement and trusted verified badge for established shops', 499.00, 30, '["Top-of-search featured badge", "Direct WhatsApp customer inquiries", "Zero commission on first 50 orders", "Analytics dashboard"]'::jsonb, true),
  ('Prime Merchant', 'Maximum visibility, area boost, and priority customer matching', 999.00, 30, '["Homepage banner rotation", "Priority hyperlocal delivery tag", "Dedicated store support", "Custom promotional badges"]'::jsonb, true)
on conflict do nothing;

-- 3.6 SELLER PROMOTIONS
create table if not exists public.seller_promotions (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id) on delete cascade,
  plan_id uuid references public.premium_plans(id) on delete set null,
  product_id uuid references public.products(id) on delete cascade,
  promotion_type text not null check (promotion_type in ('featured_seller', 'featured_product', 'sponsored_badge', 'category_boost')),
  start_date timestamptz not null default now(),
  end_date timestamptz not null,
  status text not null default 'active' check (status in ('active', 'expired', 'cancelled')),
  amount_paid numeric(10, 2) not null default 0 check (amount_paid >= 0),
  payment_status text not null default 'completed' check (payment_status in ('pending', 'completed', 'refunded')),
  created_at timestamptz not null default now()
);

-- 3.7 ADMIN AUDIT LOGS
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references auth.users(id) on delete set null,
  action text not null,
  target_type text not null,
  target_id text not null,
  details jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 3.8 REPORTS
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reported_by uuid references auth.users(id) on delete set null,
  seller_id uuid references auth.users(id) on delete cascade,
  product_id uuid references public.products(id) on delete cascade,
  report_type text not null check (report_type in ('fake_product', 'price_mismatch', 'inappropriate', 'fraud', 'other')),
  reason text not null,
  status text not null default 'pending' check (status in ('pending', 'investigating', 'resolved', 'dismissed')),
  resolution_notes text,
  created_at timestamptz not null default now()
);

-- ==============================================================================
-- 4. PRESERVE EXISTING SELLER & BACKFILL SELLER PROFILES
-- ==============================================================================

-- Backfill seller_profiles from existing profiles
insert into public.seller_profiles (user_id, shop_name, shop_address, city, contact_phone, verification_status, trust_level)
select
  p.user_id,
  coalesce(p.shop_name, p.full_name || '''s Store'),
  'Local Storefront',
  'Local',
  coalesce(p.phone, p.mobile, ''),
  case when p.seller_verification_status = 'verified' then 'approved' else 'pending' end,
  coalesce(p.seller_trust_level, 'basic')
from public.profiles p
where (p.account_type = 'seller' or p.role = 'seller')
on conflict (user_id) do nothing;

-- Ensure the seller owning the 4 live products is registered as approved
insert into public.seller_profiles (
  user_id,
  shop_name,
  shop_description,
  business_category,
  contact_phone,
  shop_address,
  city,
  verification_status,
  trust_level
) values (
  '1a343d17-ca85-405f-a21e-71f503cda338',
  'Manish Saini Electronics',
  'Hyperlocal electronics, smart bulbs, hardware, and home appliances store.',
  'Electronics',
  '7042994430',
  'Sector 15, Noida exv',
  'Noida',
  'approved',
  'verified_partner'
)
on conflict (user_id) do update set
  verification_status = 'approved',
  trust_level = 'verified_partner';

-- ==============================================================================
-- 5. FUNCTIONS (COMPATIBILITY & GOVERNANCE)
-- ==============================================================================

-- is_admin() compatibility function (aliases existing is_shopnear_admin)
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_shopnear_admin();
$$;

-- is_approved_seller() with fallback to profiles to guarantee no seller lockout
create or replace function public.is_approved_seller(target_seller_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.seller_profiles
    where user_id = target_seller_id and verification_status = 'approved'
  ) or exists (
    select 1 from public.profiles
    where user_id = target_seller_id and (
      seller_verification_status = 'verified' or account_type = 'seller' or role = 'seller'
    )
  );
$$;

-- ==============================================================================
-- 6. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

-- Enable RLS on all newly created tables
alter table public.seller_profiles enable row level security;
alter table public.seller_documents enable row level security;
alter table public.categories enable row level security;
alter table public.cart_items enable row level security;
alter table public.premium_plans enable row level security;
alter table public.seller_promotions enable row level security;
alter table public.admin_audit_logs enable row level security;
alter table public.reports enable row level security;

-- 6.1 CATEGORIES
drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read" on public.categories for select using (true);

drop policy if exists "categories_admin_all" on public.categories;
create policy "categories_admin_all" on public.categories for all to authenticated
  using (public.is_shopnear_admin()) with check (public.is_shopnear_admin());

-- 6.2 PREMIUM PLANS
drop policy if exists "plans_public_read" on public.premium_plans;
create policy "plans_public_read" on public.premium_plans for select using (is_active = true or public.is_shopnear_admin());

drop policy if exists "plans_admin_all" on public.premium_plans;
create policy "plans_admin_all" on public.premium_plans for all to authenticated
  using (public.is_shopnear_admin()) with check (public.is_shopnear_admin());

-- 6.3 SELLER PROFILES
drop policy if exists "seller_profiles_public_read" on public.seller_profiles;
create policy "seller_profiles_public_read" on public.seller_profiles for select
  using (verification_status = 'approved' or auth.uid() = user_id or public.is_shopnear_admin());

drop policy if exists "seller_profiles_insert_own" on public.seller_profiles;
create policy "seller_profiles_insert_own" on public.seller_profiles for insert to authenticated
  with check (auth.uid() = user_id or public.is_shopnear_admin());

drop policy if exists "seller_profiles_update_own" on public.seller_profiles;
create policy "seller_profiles_update_own" on public.seller_profiles for update to authenticated
  using (auth.uid() = user_id or public.is_shopnear_admin())
  with check (auth.uid() = user_id or public.is_shopnear_admin());

-- 6.4 SELLER DOCUMENTS (STRICT PRIVATE)
drop policy if exists "seller_documents_select_own" on public.seller_documents;
create policy "seller_documents_select_own" on public.seller_documents for select to authenticated
  using (auth.uid() = seller_id or public.is_shopnear_admin());

drop policy if exists "seller_documents_insert_own" on public.seller_documents;
create policy "seller_documents_insert_own" on public.seller_documents for insert to authenticated
  with check (auth.uid() = seller_id);

drop policy if exists "seller_documents_admin_manage" on public.seller_documents;
create policy "seller_documents_admin_manage" on public.seller_documents for all to authenticated
  using (public.is_shopnear_admin()) with check (public.is_shopnear_admin());

-- 6.5 CART ITEMS
drop policy if exists "cart_items_manage_own" on public.cart_items;
create policy "cart_items_manage_own" on public.cart_items for all to authenticated
  using (auth.uid() = customer_id) with check (auth.uid() = customer_id);

-- 6.6 ADMIN AUDIT LOGS
drop policy if exists "audit_logs_admin_select" on public.admin_audit_logs;
create policy "audit_logs_admin_select" on public.admin_audit_logs for select to authenticated
  using (public.is_shopnear_admin());

drop policy if exists "audit_logs_insert" on public.admin_audit_logs;
create policy "audit_logs_insert" on public.admin_audit_logs for insert to authenticated
  with check (auth.uid() is not null);

-- 6.7 REPORTS
drop policy if exists "reports_select" on public.reports;
create policy "reports_select" on public.reports for select to authenticated
  using (reported_by = auth.uid() or public.is_shopnear_admin());

drop policy if exists "reports_insert" on public.reports;
create policy "reports_insert" on public.reports for insert to authenticated
  with check (auth.uid() is not null);

drop policy if exists "reports_admin_update" on public.reports;
create policy "reports_admin_update" on public.reports for update to authenticated
  using (public.is_shopnear_admin()) with check (public.is_shopnear_admin());

-- 6.8 PRODUCTS (UPDATE SELECT POLICY SAFELY)
drop policy if exists "products_public_read_approved" on public.products;
create policy "products_public_read_approved" on public.products for select
  using (
    (moderation_status = 'approved' and public.is_approved_seller(seller_id))
    or auth.uid() = seller_id
    or public.is_shopnear_admin()
  );

-- 6.9 SELLER ORDER ITEMS ACCESS
drop policy if exists "order_items_seller_read" on public.order_items;
create policy "order_items_seller_read" on public.order_items for select to authenticated
  using (auth.uid() = seller_id or public.is_shopnear_admin());

drop policy if exists "order_items_seller_update" on public.order_items;
create policy "order_items_seller_update" on public.order_items for update to authenticated
  using (auth.uid() = seller_id or public.is_shopnear_admin())
  with check (auth.uid() = seller_id or public.is_shopnear_admin());

-- 6.10 STORAGE BUCKETS (IDEMPOTENT)
insert into storage.buckets (id, name, public)
values ('seller-documents', 'seller-documents', false)
on conflict (id) do nothing;

