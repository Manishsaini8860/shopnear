-- ShopNear Phase 6: marketplace trust, wishlist, reviews, admin and commission.
-- Apply in the Supabase SQL editor after reviewing the existing project schema.

alter table public.profiles
  add column if not exists seller_verification_status text not null default 'pending'
    check (seller_verification_status in ('pending', 'verified', 'rejected')),
  add column if not exists seller_trust_level text not null default 'basic'
    check (seller_trust_level in ('basic', 'trusted', 'highly_trusted')),
  add column if not exists seller_verified_at timestamptz,
  add column if not exists seller_verified_by uuid references auth.users(id) on delete set null;

-- Existing seller accounts should start as basic/pending; GST is intentionally not required.
update public.profiles
set seller_verification_status = coalesce(seller_verification_status, 'pending'),
    seller_trust_level = coalesce(seller_trust_level, 'basic')
where account_type = 'seller';

create table if not exists public.wishlist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  customer_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  rating integer not null check (rating between 1 and 5),
  review_text text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (customer_id, product_id, order_id)
);

create table if not exists public.commissions (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  order_item_id uuid not null references public.order_items(id) on delete cascade,
  seller_id uuid references auth.users(id) on delete set null,
  product_id uuid references public.products(id) on delete set null,
  order_amount numeric(12,2) not null check (order_amount >= 0),
  commission_rate numeric(5,2) not null default 10 check (commission_rate >= 0 and commission_rate <= 100),
  commission_amount numeric(12,2) not null check (commission_amount >= 0),
  seller_amount numeric(12,2) not null check (seller_amount >= 0),
  status text not null default 'pending' check (status in ('pending', 'earned', 'cancelled')),
  created_at timestamptz not null default now(),
  unique (order_item_id)
);

create index if not exists wishlist_user_id_idx on public.wishlist(user_id);
create index if not exists product_reviews_product_id_idx on public.product_reviews(product_id);
create index if not exists product_reviews_customer_id_idx on public.product_reviews(customer_id);
create index if not exists commissions_order_id_idx on public.commissions(order_id);
create index if not exists commissions_seller_id_idx on public.commissions(seller_id);

create or replace function public.is_shopnear_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where user_id = auth.uid() and account_type = 'admin'
  );
$$;

-- A client must never be able to promote itself by editing profile fields.
-- Supabase SQL editor/service-role maintenance has no auth.uid() and remains available
-- for creating the initial administrator noted below.
create or replace function public.prevent_profile_role_escalation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' and new.account_type not in ('customer', 'seller') and auth.uid() is not null then
    raise exception 'Profiles may only be created as customer or seller';
  end if;
  if tg_op = 'UPDATE' and old.account_type is distinct from new.account_type
     and auth.uid() is not null and not public.is_shopnear_admin() then
    raise exception 'Only an administrator can change an account type';
  end if;
  return new;
end; $$;
drop trigger if exists profiles_prevent_role_escalation on public.profiles;
create trigger profiles_prevent_role_escalation before insert or update on public.profiles
for each row execute function public.prevent_profile_role_escalation();

create or replace function public.review_is_eligible(target_product_id uuid, target_order_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1
    from public.orders o
    join public.order_items oi on oi.order_id = o.id
    where o.id = target_order_id
      and o.customer_id = auth.uid()
      and o.status = 'delivered'
      and oi.product_id = target_product_id
  );
$$;

create or replace function public.set_review_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;
drop trigger if exists product_reviews_updated_at on public.product_reviews;
create trigger product_reviews_updated_at before update on public.product_reviews
for each row execute function public.set_review_updated_at();

create or replace function public.create_order_item_commission()
returns trigger language plpgsql security definer set search_path = public as $$
declare rate numeric(5,2) := 10;
begin
  insert into public.commissions (order_id, order_item_id, seller_id, product_id, order_amount, commission_rate, commission_amount, seller_amount, status)
  values (new.order_id, new.id, new.seller_id, new.product_id, new.subtotal, rate,
          round(new.subtotal * rate / 100, 2), round(new.subtotal * (100 - rate) / 100, 2), 'pending')
  on conflict (order_item_id) do nothing;
  return new;
end; $$;
drop trigger if exists order_items_create_commission on public.order_items;
create trigger order_items_create_commission after insert on public.order_items
for each row execute function public.create_order_item_commission();

create or replace function public.sync_commission_status()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'delivered' then
    update public.commissions set status = 'earned' where order_id = new.id and status = 'pending';
  elsif new.status = 'cancelled' then
    update public.commissions set status = 'cancelled' where order_id = new.id and status <> 'earned';
  end if;
  return new;
end; $$;
drop trigger if exists orders_sync_commission_status on public.orders;
create trigger orders_sync_commission_status after update of status on public.orders
for each row execute function public.sync_commission_status();

alter table public.wishlist enable row level security;
alter table public.product_reviews enable row level security;
alter table public.commissions enable row level security;

grant select, insert, delete on public.wishlist to authenticated;
grant select, insert, update, delete on public.product_reviews to authenticated;
grant select on public.commissions to authenticated;

drop policy if exists wishlist_own_rows on public.wishlist;
create policy wishlist_own_rows on public.wishlist for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists reviews_public_read on public.product_reviews;
create policy reviews_public_read on public.product_reviews for select using (true);
drop policy if exists reviews_insert_purchased_only on public.product_reviews;
create policy reviews_insert_purchased_only on public.product_reviews for insert to authenticated
  with check (customer_id = auth.uid() and public.review_is_eligible(product_id, order_id));
drop policy if exists reviews_update_owner_or_admin on public.product_reviews;
create policy reviews_update_owner_or_admin on public.product_reviews for update to authenticated
  using (customer_id = auth.uid() or public.is_shopnear_admin())
  with check (customer_id = auth.uid() or public.is_shopnear_admin());
drop policy if exists reviews_delete_owner_or_admin on public.product_reviews;
create policy reviews_delete_owner_or_admin on public.product_reviews for delete to authenticated
  using (customer_id = auth.uid() or public.is_shopnear_admin());

drop policy if exists commissions_seller_or_admin_read on public.commissions;
create policy commissions_seller_or_admin_read on public.commissions for select to authenticated
  using (seller_id = auth.uid() or public.is_shopnear_admin());

-- Admin policies for the existing tables. Do not remove existing policies.
drop policy if exists profiles_admin_manage on public.profiles;
create policy profiles_admin_manage on public.profiles for all to authenticated
  using (public.is_shopnear_admin()) with check (public.is_shopnear_admin());
drop policy if exists products_admin_manage on public.products;
create policy products_admin_manage on public.products for all to authenticated
  using (public.is_shopnear_admin()) with check (public.is_shopnear_admin());
drop policy if exists orders_admin_read on public.orders;
create policy orders_admin_read on public.orders for select to authenticated using (public.is_shopnear_admin());
drop policy if exists order_items_admin_read on public.order_items;
create policy order_items_admin_read on public.order_items for select to authenticated using (public.is_shopnear_admin());

-- Create the first admin manually in Supabase SQL editor (replace UUID):
-- update public.profiles set account_type = 'admin' where user_id = 'YOUR-USER-UUID';
