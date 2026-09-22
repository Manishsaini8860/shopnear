import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env' })

const url = process.env.VITE_SUPABASE_URL
const anonKey = process.env.VITE_SUPABASE_KEY

async function verifyGrants() {
  console.log('=== VERIFYING SUPABASE TABLE-LEVEL GRANTS ===\n')

  const anonClient = createClient(url, anonKey)

  // 1. Categories REST access
  const { data: cats, error: catErr } = await anonClient.from('categories').select('*')
  console.log('1. categories REST access:', {
    status: catErr ? `FAILED (${catErr.code}: ${catErr.message})` : 'SUCCESS',
    rowCount: cats?.length
  })

  // 2. Premium Plans REST access
  const { data: plans, error: planErr } = await anonClient.from('premium_plans').select('*')
  console.log('2. premium_plans REST access:', {
    status: planErr ? `FAILED (${planErr.code}: ${planErr.message})` : 'SUCCESS',
    rowCount: plans?.length
  })

  // 3. Seller Profiles REST access
  const { data: sellers, error: sellerErr } = await anonClient.from('seller_profiles').select('*')
  console.log('3. seller_profiles REST access:', {
    status: sellerErr ? `FAILED (${sellerErr.code}: ${sellerErr.message})` : 'SUCCESS',
    rowCount: sellers?.length,
    approvedSeller: sellers?.find(s => s.user_id === '1a343d17-ca85-405f-a21e-71f503cda338')?.shop_name
  })

  // 4. Private seller_documents protection
  const { data: docs, error: docErr } = await anonClient.from('seller_documents').select('*')
  console.log('4. seller_documents private protection:', {
    status: docErr ? `BLOCKED (${docErr.code})` : (docs?.length === 0 ? 'PROTECTED BY RLS (0 rows returned to anon)' : 'WARNING: LEAKED ROWS'),
    rowCount: docs?.length || 0
  })

  // 5. Admin audit logs protection
  const { data: logs, error: logErr } = await anonClient.from('admin_audit_logs').select('*')
  console.log('5. admin_audit_logs private protection:', {
    status: logErr ? `BLOCKED (${logErr.code})` : (logs?.length === 0 ? 'PROTECTED BY RLS (0 rows returned to anon)' : 'WARNING: LEAKED ROWS'),
    rowCount: logs?.length || 0
  })

  const allPublicPass = !catErr && !planErr && !sellerErr
  console.log('\nGrants Status:', allPublicPass ? 'ALL GRANTS ACTIVE & VERIFIED ✅' : 'GRANTS PENDING EXECUTION IN SQL EDITOR ⚠️')
  return allPublicPass
}

verifyGrants().catch(console.error)

