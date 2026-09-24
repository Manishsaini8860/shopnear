-- ==============================================================================
-- ShopNear: Production Demo Accounts Provisioning
-- File: supabase/migrations/20260924_shopnear_demo_accounts.sql
-- Date: 2026-09-24
-- Target: Supabase / PostgreSQL (New Production Database: hrvtbobconpdiyxoenvn)
-- Purpose:
--   Safely and idempotently provision real Supabase Auth accounts and linked
--   public.profiles / public.seller_profiles records for the 3 demo roles:
--     1. Customer: customer@shopnear.local (Priya Verma)
--     2. Seller:   seller@shopnear.local   (Suresh Sharma - Sharma Electronics & Hardware)
--     3. Admin:    admin@shopnear.local    (System Administrator)
--
-- Safety Guarantees:
--   - Strictly IDEMPOTENT: running once or multiple times produces the exact same state.
--   - Uses ONLY actual verified columns from the new database schema:
--       profiles:        id (PK references auth.users), email, full_name, phone, account_type, seller_verification_status, seller_trust_level, updated_at
--       seller_profiles: user_id, shop_name, description, category, phone, address, city, state, pincode, verification_status, trust_level, updated_at
--   - Does NOT use non-existent legacy columns (no user_id/mobile/address on profiles; no shop_description/business_category/contact_phone/is_premium on seller_profiles).
--   - Does NOT reference any legacy UUIDs from older Supabase instances.
--   - Does NOT delete, reset, or disrupt any existing user, product, or order.
--   - Does NOT alter RLS policies, storage policies, or table schemas.
--   - Passwords for existing accounts are safely set to verified demo credentials.
-- ==============================================================================

-- 1. Ensure required cryptographic extension is available
create extension if not exists pgcrypto with schema extensions;

do $$
declare
  v_customer_id uuid;
  v_seller_id   uuid;
  v_admin_id    uuid;
  v_has_identities boolean;
  v_id_type text;
  v_has_provider_id boolean;
begin
  -- Check if auth.identities table exists
  select exists (
    select 1 from information_schema.tables 
    where table_schema = 'auth' and table_name = 'identities'
  ) into v_has_identities;

  if v_has_identities then
    select data_type into v_id_type 
    from information_schema.columns 
    where table_schema = 'auth' and table_name = 'identities' and column_name = 'id';

    select exists (
      select 1 from information_schema.columns 
      where table_schema = 'auth' and table_name = 'identities' and column_name = 'provider_id'
    ) into v_has_provider_id;
  end if;

  -- ============================================================================
  -- 1. DEMO CUSTOMER: customer@shopnear.local
  -- ============================================================================
  select id into v_customer_id from auth.users where lower(email) = 'customer@shopnear.local';

  if v_customer_id is null then
    v_customer_id := gen_random_uuid();

    insert into auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000',
      v_customer_id,
      'authenticated',
      'authenticated',
      'customer@shopnear.local',
      extensions.crypt('CustomerPass123!', extensions.gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Priya Verma","phone":"9833445566","account_type":"customer"}'::jsonb,
      now(),
      now(),
      '',
      '',
      '',
      ''
    );

    if v_has_identities then
      if v_has_provider_id then
        if v_id_type = 'uuid' then
          execute 'insert into auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at) values ($1, $2, $3, $4, $5, now(), now(), now()) on conflict do nothing'
            using gen_random_uuid(), v_customer_id, jsonb_build_object('sub', v_customer_id::text, 'email', 'customer@shopnear.local'), 'email', v_customer_id::text;
        else
          execute 'insert into auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at) values ($1, $2, $3, $4, $5, now(), now(), now()) on conflict do nothing'
            using v_customer_id::text, v_customer_id, jsonb_build_object('sub', v_customer_id::text, 'email', 'customer@shopnear.local'), 'email', v_customer_id::text;
        end if;
      else
        execute 'insert into auth.identities (id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at) values ($1, $2, $3, $4, now(), now(), now()) on conflict do nothing'
          using v_customer_id::text, v_customer_id, jsonb_build_object('sub', v_customer_id::text, 'email', 'customer@shopnear.local'), 'email';
      end if;
    end if;
  else
    -- If user already exists, ensure email is confirmed, password is updated, and metadata is complete
    update auth.users
    set email_confirmed_at = coalesce(email_confirmed_at, now()),
        encrypted_password = extensions.crypt('CustomerPass123!', extensions.gen_salt('bf')),
        raw_app_meta_data = '{"provider":"email","providers":["email"]}'::jsonb,
        raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"full_name":"Priya Verma","phone":"9833445566","account_type":"customer"}'::jsonb,
        updated_at = now()
    where id = v_customer_id;
  end if;

  -- Upsert customer in public.profiles (Actual verified schema: id, email, full_name, phone, account_type)
  insert into public.profiles (
    id,
    email,
    full_name,
    phone,
    account_type,
    updated_at
  ) values (
    v_customer_id,
    'customer@shopnear.local',
    'Priya Verma',
    '9833445566',
    'customer',
    now()
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = excluded.full_name,
    phone = excluded.phone,
    account_type = 'customer',
    updated_at = now();

  -- ============================================================================
  -- 2. DEMO SELLER: seller@shopnear.local
  -- ============================================================================
  select id into v_seller_id from auth.users where lower(email) = 'seller@shopnear.local';

  if v_seller_id is null then
    v_seller_id := gen_random_uuid();

    insert into auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000',
      v_seller_id,
      'authenticated',
      'authenticated',
      'seller@shopnear.local',
      extensions.crypt('SellerPass123!', extensions.gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Suresh Sharma","phone":"9876543210","account_type":"seller","shop_name":"Sharma Electronics & Hardware"}'::jsonb,
      now(),
      now(),
      '',
      '',
      '',
      ''
    );

    if v_has_identities then
      if v_has_provider_id then
        if v_id_type = 'uuid' then
          execute 'insert into auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at) values ($1, $2, $3, $4, $5, now(), now(), now()) on conflict do nothing'
            using gen_random_uuid(), v_seller_id, jsonb_build_object('sub', v_seller_id::text, 'email', 'seller@shopnear.local'), 'email', v_seller_id::text;
        else
          execute 'insert into auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at) values ($1, $2, $3, $4, $5, now(), now(), now()) on conflict do nothing'
            using v_seller_id::text, v_seller_id, jsonb_build_object('sub', v_seller_id::text, 'email', 'seller@shopnear.local'), 'email', v_seller_id::text;
        end if;
      else
        execute 'insert into auth.identities (id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at) values ($1, $2, $3, $4, now(), now(), now()) on conflict do nothing'
          using v_seller_id::text, v_seller_id, jsonb_build_object('sub', v_seller_id::text, 'email', 'seller@shopnear.local'), 'email';
      end if;
    end if;
  else
    -- If user already exists, ensure email is confirmed, password is updated, and metadata is complete
    update auth.users
    set email_confirmed_at = coalesce(email_confirmed_at, now()),
        encrypted_password = extensions.crypt('SellerPass123!', extensions.gen_salt('bf')),
        raw_app_meta_data = '{"provider":"email","providers":["email"]}'::jsonb,
        raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"full_name":"Suresh Sharma","phone":"9876543210","account_type":"seller","shop_name":"Sharma Electronics & Hardware"}'::jsonb,
        updated_at = now()
    where id = v_seller_id;
  end if;

  -- Upsert seller in public.profiles (Actual verified schema)
  insert into public.profiles (
    id,
    email,
    full_name,
    phone,
    account_type,
    seller_verification_status,
    seller_trust_level,
    updated_at
  ) values (
    v_seller_id,
    'seller@shopnear.local',
    'Suresh Sharma',
    '9876543210',
    'seller',
    'verified',
    'trusted',
    now()
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = excluded.full_name,
    phone = excluded.phone,
    account_type = 'seller',
    seller_verification_status = 'verified',
    seller_trust_level = 'trusted',
    updated_at = now();

  -- Upsert seller in public.seller_profiles (Actual verified schema: user_id, shop_name, description, category, phone, address, city, state, pincode, verification_status, trust_level)
  insert into public.seller_profiles (
    user_id,
    shop_name,
    description,
    category,
    phone,
    address,
    city,
    state,
    pincode,
    verification_status,
    trust_level,
    updated_at
  ) values (
    v_seller_id,
    'Sharma Electronics & Hardware',
    'Authorized retailer of genuine LED lighting, smart switches, electrical supplies and appliances with local on-site warranty.',
    'Electronics & Electricals',
    '9876543210',
    'Shop 14, Main Commercial Complex, Sector 18',
    'Noida',
    'Uttar Pradesh',
    '201301',
    'approved',
    'verified_partner',
    now()
  )
  on conflict (user_id) do update set
    shop_name = excluded.shop_name,
    description = excluded.description,
    category = excluded.category,
    phone = excluded.phone,
    address = excluded.address,
    city = excluded.city,
    state = excluded.state,
    pincode = excluded.pincode,
    verification_status = 'approved',
    trust_level = 'verified_partner',
    updated_at = now();

  -- ============================================================================
  -- 3. DEMO ADMIN: admin@shopnear.local
  -- ============================================================================
  select id into v_admin_id from auth.users where lower(email) = 'admin@shopnear.local';

  if v_admin_id is null then
    v_admin_id := gen_random_uuid();

    insert into auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000',
      v_admin_id,
      'authenticated',
      'authenticated',
      'admin@shopnear.local',
      extensions.crypt('AdminPass123!', extensions.gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"System Administrator","phone":"9800000000","account_type":"admin"}'::jsonb,
      now(),
      now(),
      '',
      '',
      '',
      ''
    );

    if v_has_identities then
      if v_has_provider_id then
        if v_id_type = 'uuid' then
          execute 'insert into auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at) values ($1, $2, $3, $4, $5, now(), now(), now()) on conflict do nothing'
            using gen_random_uuid(), v_admin_id, jsonb_build_object('sub', v_admin_id::text, 'email', 'admin@shopnear.local'), 'email', v_admin_id::text;
        else
          execute 'insert into auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at) values ($1, $2, $3, $4, $5, now(), now(), now()) on conflict do nothing'
            using v_admin_id::text, v_admin_id, jsonb_build_object('sub', v_admin_id::text, 'email', 'admin@shopnear.local'), 'email', v_admin_id::text;
        end if;
      else
        execute 'insert into auth.identities (id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at) values ($1, $2, $3, $4, now(), now(), now()) on conflict do nothing'
          using v_admin_id::text, v_admin_id, jsonb_build_object('sub', v_admin_id::text, 'email', 'admin@shopnear.local'), 'email';
      end if;
    end if;
  else
    -- If user already exists, ensure email is confirmed, password is updated, and metadata is complete
    update auth.users
    set email_confirmed_at = coalesce(email_confirmed_at, now()),
        encrypted_password = extensions.crypt('AdminPass123!', extensions.gen_salt('bf')),
        raw_app_meta_data = '{"provider":"email","providers":["email"]}'::jsonb,
        raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"full_name":"System Administrator","phone":"9800000000","account_type":"admin"}'::jsonb,
        updated_at = now()
    where id = v_admin_id;
  end if;

  -- Upsert admin in public.profiles (Actual verified schema)
  insert into public.profiles (
    id,
    email,
    full_name,
    phone,
    account_type,
    updated_at
  ) values (
    v_admin_id,
    'admin@shopnear.local',
    'System Administrator',
    '9800000000',
    'admin',
    now()
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = excluded.full_name,
    phone = excluded.phone,
    account_type = 'admin',
    updated_at = now();

end $$;
