-- ==============================================================================
-- ShopNear: PostgreSQL Table-Level GRANTs on Newly Created Tables
-- File: supabase/migrations/20260922_grant_permissions.sql
-- Date: 2026-09-22
-- Purpose:
--   Assign table-level GRANT permissions to `anon` and `authenticated` roles
--   so that Row Level Security (RLS) policies can govern table operations.
-- ==============================================================================

grant usage on schema public to anon, authenticated;

grant select on public.categories to anon, authenticated;
grant select on public.premium_plans to anon, authenticated;
grant select on public.seller_profiles to anon, authenticated;

grant all on public.categories to authenticated;
grant all on public.premium_plans to authenticated;
grant all on public.seller_profiles to authenticated;
grant all on public.seller_documents to authenticated;
grant all on public.cart_items to authenticated;
grant all on public.seller_promotions to authenticated;
grant all on public.admin_audit_logs to authenticated;
grant all on public.reports to authenticated;

