-- ==============================================================================
-- ShopNear: Complete New Architecture Database Schema & Security Migration
-- Target: Supabase / PostgreSQL
-- Date: 2026-09-16
-- Notice: Prepared locally. Apply via Supabase SQL Editor once access is available.
-- ==============================================================================

-- 1. EXTENSIONS & ENUMS
create extension if not exists "uuid-ossp";

-- 2. PROFILES (Base user table extending auth.users)
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references auth.users(id) on delete cascade,
  email text,
  full_name text not null,
  mobile text,
  account_type text not null check (account_type in ('customer', 'seller', 'admin')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. SELLER PROFILES & VERIFICATION
-- Explicitly separates seller details from base profiles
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
  verification_status text not null default 'pending' check (verification_status in ('pending', 'approved', 'rejected', 'suspended', 'blocked')),
  rejection_reason text,
  trust_level text not null default 'basic' check (trust_level in ('basic', 'trusted', 'verified_partner')),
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

-- 4. SELLER VERIFICATION DOCUMENTS
create table if not exists public.seller_documents (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id) on delete cascade,
  document_type text not null check (document_type in ('id_proof', 'business_license', 'shop_photo', 'tax_id', 'other')),
  document_url text not null,
  file_name text,
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  created_at timestamptz not null default now()
);

-- 5. CATEGORIES
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  slug text unique not null,
  icon text,
  description text,
  display_order integer default 0,
  created_at timestamptz not null default now()
);

-- 6. PRODUCTS (With seller relation & moderation status)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  category text not null,
  name text not null,
  description text,
  price numeric(12, 2) not null check (price >= 0),
  original_price numeric(12, 2) check (original_price >= price),
  image_url text,
  stock_quantity integer not null default 1 check (stock_quantity >= 0),
  is_in_stock boolean not null default true,
  moderation_status text not null default 'approved' check (moderation_status in ('pending', 'approved', 'rejected')),
  moderation_reason text,
  is_featured boolean not null default false,
  seller_name text,
  seller_location text,
  seller_latitude numeric(10, 7),
  seller_longitude numeric(10, 7),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. REVIEWS (Product & Seller)
create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  customer_id uuid not null references auth.users(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  title text,
  review_text text not null,
  verified_purchase boolean not null default false,
  is_approved boolean not null default true,
  created_at timestamptz not null default now()
);

-- 8. CUSTOMER WISHLIST & CART
create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (customer_id, product_id)
);

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (customer_id, product_id)
);

-- 9. ORDERS & ORDER ITEMS
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  customer_id uuid not null references auth.users(id) on delete restrict,
  customer_name text not null,
  customer_phone text not null,
  delivery_address text not null,
  delivery_city text,
  total_amount numeric(12, 2) not null check (total_amount >= 0),
  payment_method text not null default 'cod' check (payment_method in ('cod', 'online_pending')),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  cancellation_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  seller_id uuid not null references auth.users(id) on delete restrict,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_image text,
  price numeric(12, 2) not null check (price >= 0),
  quantity integer not null check (quantity > 0),
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  created_at timestamptz not null default now()
);

-- 10. PREMIUM MONETIZATION PLANS & PROMOTIONS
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

-- 11. ADMIN AUDIT LOGS & REPORTS
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references auth.users(id) on delete set null,
  action text not null,
  target_type text not null,
  target_id text not null,
  details jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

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

-- 12. ROW LEVEL SECURITY (RLS) POLICIES
alter table public.profiles enable row level security;
alter table public.seller_profiles enable row level security;
alter table public.seller_documents enable row level security;
alter table public.products enable row level security;
alter table public.product_reviews enable row level security;
alter table public.wishlists enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.seller_promotions enable row level security;
alter table public.admin_audit_logs enable row level security;
alter table public.reports enable row level security;

-- Helper function: Is admin?
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where user_id = auth.uid() and account_type = 'admin'
  );
$$;

-- Helper function: Is approved seller?
create or replace function public.is_approved_seller(target_seller_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.seller_profiles
    where user_id = target_seller_id and verification_status = 'approved'
  );
$$;

-- PROFILES POLICIES
create policy "Users can read their own profile"
  on public.profiles for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- SELLER PROFILES POLICIES
create policy "Public can view approved sellers only"
  on public.seller_profiles for select
  using (verification_status = 'approved' or auth.uid() = user_id or public.is_admin());

create policy "Sellers can update their own profile"
  on public.seller_profiles for update
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- PRODUCTS POLICIES
-- Only products from approved sellers and with moderation_status = 'approved' are publicly visible
create policy "Public can only view approved products from approved sellers"
  on public.products for select
  using (
    (moderation_status = 'approved' and public.is_approved_seller(seller_id))
    or auth.uid() = seller_id
    or public.is_admin()
  );

create policy "Approved sellers can manage their own products"
  on public.products for all
  using (
    (auth.uid() = seller_id and public.is_approved_seller(auth.uid()))
    or public.is_admin()
  );

-- ORDERS POLICIES
create policy "Customers can view their own orders"
  on public.orders for select
  using (auth.uid() = customer_id or public.is_admin());

create policy "Customers can create orders"
  on public.orders for insert
  with check (auth.uid() = customer_id);

create policy "Sellers can view order items for their products"
  on public.order_items for select
  using (auth.uid() = seller_id or public.is_admin());

-- DOCUMENTS POLICIES (Strict: Private to seller & admin)
create policy "Documents are only visible to the seller and admins"
  on public.seller_documents for select
  using (auth.uid() = seller_id or public.is_admin());

create policy "Sellers can upload their own verification documents"
  on public.seller_documents for insert
  with check (auth.uid() = seller_id);

-- ADMIN AUDIT POLICIES
create policy "Only admins can view audit logs"
  on public.admin_audit_logs for all
  using (public.is_admin());

-- ==============================================================================
-- 13. STORAGE BUCKETS CONFIGURATION (FOR MANUAL SUPABASE DASHBOARD SETUP)
-- ==============================================================================
-- Bucket 1: product-images (Public read, authenticated write)
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "Product images are publicly accessible"
  on storage.objects for select
  using (bucket_id = 'product-images');

create policy "Approved sellers can upload product images"
  on storage.objects for insert
  with check (
    bucket_id = 'product-images'
    and auth.role() = 'authenticated'
    and public.is_approved_seller(auth.uid())
  );

-- Bucket 2: seller-documents (Private: accessible only by applicant and admin)
insert into storage.buckets (id, name, public)
values ('seller-documents', 'seller-documents', false)
on conflict (id) do nothing;

create policy "Sellers can view own documents"
  on storage.objects for select
  using (
    bucket_id = 'seller-documents'
    and (auth.uid()::text = (storage.foldername(name))[1] or public.is_admin())
  );

create policy "Sellers can upload own documents"
  on storage.objects for insert
  with check (
    bucket_id = 'seller-documents'
    and auth.role() = 'authenticated'
    and auth.uid()::text = (storage.foldername(name))[1]
  );


