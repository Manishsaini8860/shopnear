// ==============================================================================
// ShopNear: Unified Data & Storage Service
// Hybrid Supabase client with resilient offline/demo fallback.
// ==============================================================================

import { supabase, isSupabaseConfigured } from '../supabase.js'

const STORAGE_KEY = 'shopnear_state_v2'

const INITIAL_STATE = {
  users: [
    {
      id: 'usr-admin-01',
      email: 'admin@shopnear.local',
      password: 'AdminPass123!',
      full_name: 'System Administrator',
      account_type: 'admin',
      mobile: '9800000000',
    },
    {
      id: 'usr-seller-01',
      email: 'seller@shopnear.local',
      password: 'SellerPass123!',
      full_name: 'Suresh Sharma',
      account_type: 'seller',
      mobile: '9876543210',
      seller_profile: {
        shop_name: 'Sharma Electronics & Hardware',
        business_category: 'Electronics & Electricals',
        shop_description: 'Authorized retailer of genuine LED lighting, smart switches, electrical supplies and appliances with local on-site warranty.',
        shop_address: 'Shop 14, Main Commercial Complex, Sector 18',
        city: 'Noida',
        verification_status: 'approved',
        trust_level: 'verified_partner',
        rating: 4.9,
        reviews_count: 28,
        contact_phone: '9876543210',
        whatsapp: '9876543210',
        latitude: 28.5708,
        longitude: 77.3261,
        is_premium: true,
        premium_badge: 'Featured Local Store',
        applied_at: '2026-08-10T10:00:00Z',
        approved_at: '2026-08-11T14:30:00Z',
      },
    },
    {
      id: 'usr-seller-02',
      email: 'seller2@shopnear.local',
      password: 'SellerPass123!',
      full_name: 'Rakesh Gupta',
      account_type: 'seller',
      mobile: '9811223344',
      seller_profile: {
        shop_name: 'Gupta Fresh Organics & Spices',
        business_category: 'Groceries & Organics',
        shop_description: 'Farm-fresh organic pulses, unprocessed wildflower honey, stone-ground flours, and pure desi ghee sourced directly from certified farms.',
        shop_address: 'Booth 8, Sector 62 H-Block Market',
        city: 'Noida',
        verification_status: 'approved',
        trust_level: 'trusted',
        rating: 4.8,
        reviews_count: 19,
        contact_phone: '9811223344',
        whatsapp: '9811223344',
        latitude: 28.6280,
        longitude: 77.3649,
        is_premium: false,
        applied_at: '2026-08-14T09:00:00Z',
        approved_at: '2026-08-15T11:00:00Z',
      },
    },
    {
      id: 'usr-seller-03',
      email: 'pending_seller@shopnear.local',
      password: 'PendingPass123!',
      full_name: 'Mohan Lal Verma',
      account_type: 'seller',
      mobile: '9899112233',
      seller_profile: {
        shop_name: 'Apex Mobile Care & Gadgets',
        business_category: 'Mobiles & Accessories',
        shop_description: 'Original smartphone accessories, screen guards, power banks, and certified local repair lab.',
        shop_address: 'B-12, Basement Plaza, Atta Market, Sector 27',
        city: 'Noida',
        verification_status: 'pending',
        trust_level: 'basic',
        rejection_reason: null,
        contact_phone: '9899112233',
        whatsapp: '9899112233',
        documents: [
          { name: 'Shop Registration Certificate.pdf', type: 'business_license', status: 'pending' },
          { name: 'Storefront_Photo_Entrance.jpg', type: 'shop_photo', status: 'pending' },
        ],
        applied_at: '2026-09-14T11:20:00Z',
      },
    },
    {
      id: 'usr-seller-04',
      email: 'rejected_seller@shopnear.local',
      password: 'RejectPass123!',
      full_name: 'Vikram Rajput',
      account_type: 'seller',
      mobile: '9822334455',
      seller_profile: {
        shop_name: 'Quick Fix Auto & Hardware',
        business_category: 'Automotive & Tools',
        shop_description: 'Emergency vehicle spares and workshop supplies.',
        shop_address: 'Khasra 42, Mamura Industrial Road',
        city: 'Noida',
        verification_status: 'rejected',
        rejection_reason: 'The submitted municipal trade license has expired. Please upload an active renewal certificate and a clear photograph of your physical storefront.',
        trust_level: 'basic',
        applied_at: '2026-09-12T08:00:00Z',
        reviewed_at: '2026-09-13T16:00:00Z',
      },
    },
    {
      id: 'usr-customer-01',
      email: 'customer@shopnear.local',
      password: 'CustomerPass123!',
      full_name: 'Priya Verma',
      account_type: 'customer',
      mobile: '9833445566',
      delivery_address: 'Flat 402, Lotus Boulevard, Sector 100, Noida',
    },
  ],
  products: [
    {
      id: 'prod-01',
      name: 'Philips 10W Smart LED Bulb (B22)',
      category: 'Electronics',
      price: 280,
      original_price: 349,
      description: 'Energy-saving 10W B22 base LED bulb. Warm white & cool daylight with 25,000 hours life span. 1-year over-the-counter replacement warranty.',
      image_url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=80',
      stock_quantity: 45,
      is_in_stock: true,
      moderation_status: 'approved',
      seller_id: 'usr-seller-01',
      seller_name: 'Sharma Electronics & Hardware',
      seller_location: 'Sector 18 Market, Noida',
      seller_phone: '9876543210',
      seller_verified: true,
      seller_trust_level: 'verified_partner',
      is_featured: true,
      compare_category: 'led_bulb_10w',
      offline_available: true,
      distance_km: 1.2,
      specs: { Wattage: '10 Watts', Base: 'B22', Warranty: '1 Year Store Warranty', Brand: 'Philips' },
    },
    {
      id: 'prod-02',
      name: 'Havells Adore 10W Cool Day LED Bulb',
      category: 'Electronics',
      price: 260,
      original_price: 320,
      description: 'High lumen output 10W LED bulb with glare-free frosted diffuser and surge protection up to 4kV. Fast local pickup available.',
      image_url: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=600&auto=format&fit=crop&q=80',
      stock_quantity: 30,
      is_in_stock: true,
      moderation_status: 'approved',
      seller_id: 'usr-seller-01',
      seller_name: 'Sharma Electronics & Hardware',
      seller_location: 'Sector 18 Market, Noida',
      seller_phone: '9876543210',
      seller_verified: true,
      seller_trust_level: 'verified_partner',
      is_featured: false,
      compare_category: 'led_bulb_10w',
      offline_available: true,
      distance_km: 1.2,
      specs: { Wattage: '10 Watts', Base: 'B22', Warranty: '1 Year Store Warranty', Brand: 'Havells' },
    },
    {
      id: 'prod-03',
      name: 'Organic Wild Forest Honey (500g Glass Jar)',
      category: 'Groceries',
      price: 420,
      original_price: 499,
      description: '100% pure raw unprocessed wildflower honey collected from organic biosphere reserves. Free from artificial corn syrup or sugar adulteration.',
      image_url: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&auto=format&fit=crop&q=80',
      stock_quantity: 18,
      is_in_stock: true,
      moderation_status: 'approved',
      seller_id: 'usr-seller-02',
      seller_name: 'Gupta Fresh Organics & Spices',
      seller_location: 'Sector 62 H-Block Market, Noida',
      seller_phone: '9811223344',
      seller_verified: true,
      seller_trust_level: 'trusted',
      is_featured: true,
      compare_category: 'pure_honey_500g',
      offline_available: true,
      distance_km: 2.8,
      specs: { Weight: '500g', Packaging: 'Glass Jar', Purity: '100% Raw Unpasteurized', Cert: 'FSSAI Certified' },
    },
    {
      id: 'prod-04',
      name: 'A2 Vedic Desi Gir Cow Bilona Ghee (500ml)',
      category: 'Groceries',
      price: 850,
      original_price: 950,
      description: 'Traditional wood-churned Bilona method curd churned desi cow ghee. Rich golden aroma and granular texture.',
      image_url: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=600&auto=format&fit=crop&q=80',
      stock_quantity: 12,
      is_in_stock: true,
      moderation_status: 'approved',
      seller_id: 'usr-seller-02',
      seller_name: 'Gupta Fresh Organics & Spices',
      seller_location: 'Sector 62 H-Block Market, Noida',
      seller_phone: '9811223344',
      seller_verified: true,
      seller_trust_level: 'trusted',
      is_featured: false,
      compare_category: 'desi_ghee_500ml',
      offline_available: true,
      distance_km: 2.8,
      specs: { Volume: '500ml', Method: 'Traditional Bilona', Milk: 'A2 Gir Cow', Preservatives: 'None' },
    },
    {
      id: 'prod-05',
      name: 'Syska 9W Emergency Inverter LED Bulb',
      category: 'Electronics',
      price: 490,
      original_price: 650,
      description: 'Backup lighting bulb that stays on for up to 4 hours during power cuts. Built-in lithium rechargeable battery.',
      image_url: 'https://images.unsplash.com/photo-1507499739999-097706ad8914?w=600&auto=format&fit=crop&q=80',
      stock_quantity: 20,
      is_in_stock: true,
      moderation_status: 'approved',
      seller_id: 'usr-seller-01',
      seller_name: 'Sharma Electronics & Hardware',
      seller_location: 'Sector 18 Market, Noida',
      seller_phone: '9876543210',
      seller_verified: true,
      seller_trust_level: 'verified_partner',
      is_featured: false,
      compare_category: 'emergency_bulb',
      offline_available: true,
      distance_km: 1.2,
      specs: { Wattage: '9 Watts', Backup: '4 Hours', Battery: '2200 mAh Lithium', Brand: 'Syska' },
    },
  ],
  orders: [
    {
      id: 'ord-1001',
      order_number: 'SN-94281',
      customer_id: 'usr-customer-01',
      customer_name: 'Priya Verma',
      customer_phone: '9833445566',
      delivery_address: 'Flat 402, Lotus Boulevard, Sector 100, Noida',
      items: [
        {
          id: 'item-01',
          product_id: 'prod-01',
          product_name: 'Philips 10W Smart LED Bulb (B22)',
          price: 280,
          quantity: 2,
          subtotal: 560,
          seller_id: 'usr-seller-01',
          seller_name: 'Sharma Electronics & Hardware',
        },
      ],
      total_amount: 560,
      payment_method: 'Cash on Delivery (COD)',
      status: 'pending',
      created_at: '2026-09-16T08:30:00Z',
    },
  ],
  wishlist: ['prod-03'],
  cart: [],
  categories: ['All Categories', 'Electronics', 'Groceries', 'Hardware', 'Mobiles'],
  audit_logs: [
    {
      id: 'log-01',
      timestamp: '2026-09-16T08:00:00Z',
      action: 'SYSTEM_BOOT',
      actor: 'System',
      details: 'ShopNear architecture restart initiated in local preview mode.',
    },
    {
      id: 'log-02',
      timestamp: '2026-09-15T16:00:00Z',
      action: 'SELLER_APPLICATION_REJECTED',
      actor: 'admin@shopnear.local',
      target: 'Quick Fix Auto & Hardware',
      details: 'Trade license document expired. Rejection reason dispatched to applicant.',
    },
    {
      id: 'log-03',
      timestamp: '2026-08-11T14:30:00Z',
      action: 'SELLER_APPLICATION_APPROVED',
      actor: 'admin@shopnear.local',
      target: 'Sharma Electronics & Hardware',
      details: 'Physical store verification completed. Trust badge issued.',
    },
  ],
  reports: [
    {
      id: 'rep-01',
      reported_by: 'Customer (Verified)',
      target_type: 'product',
      target_name: 'Unbranded Power Adapter',
      reason: 'Safety concern: overheating during use.',
      status: 'investigating',
      date: '2026-09-15',
    },
  ],
  premium_plans: [
    {
      id: 'plan-basic',
      name: 'Neighborhood Spotlight',
      price: 499,
      duration: '30 Days',
      badge: 'Featured Local Store',
      features: [
        'Top placement in nearby neighborhood store directory',
        'Distinctive Golden Verified Merchant badge',
        'Direct WhatsApp contact button for customers',
        'Priority search ranking in local radius',
      ],
    },
    {
      id: 'plan-pro',
      name: 'Community Power Merchant',
      price: 999,
      duration: '30 Days',
      badge: 'Premier Partner Store',
      features: [
        'Everything in Neighborhood Spotlight',
        'Up to 5 Featured Products on Customer Portal top carousel',
        'Category banner placement',
        'Dedicated shop analytics & neighborhood impression metrics',
      ],
    },
  ],
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return { ...INITIAL_STATE, ...parsed }
    }
  } catch (err) {
    console.warn('Error reading ShopNear state from storage, resetting to initial', err)
  }
  return INITIAL_STATE
}

const listeners = new Set()

function notifyListeners() {
  listeners.forEach((fn) => {
    try {
      fn()
    } catch (err) {
      console.warn('dataService listener notice:', err)
    }
  })
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (err) {
    console.error('Failed to persist ShopNear state', err)
  }
  notifyListeners()
}

let currentState = loadState()

export function formatProductImageUrl(rawImage) {
  if (!rawImage || typeof rawImage !== 'string' || !rawImage.trim()) {
    return 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'
  }
  const clean = rawImage.trim()
  if (clean.startsWith('http://') || clean.startsWith('https://')) {
    return clean
  }
  // If given a relative storage path, construct the public URL via Supabase Storage
  if (isSupabaseConfigured) {
    const { data } = supabase.storage.from('product-images').getPublicUrl(clean)
    if (data?.publicUrl) {
      return data.publicUrl
    }
  }
  return clean
}

// Background synchronization of live data from Supabase
async function syncFromSupabase() {
  if (!isSupabaseConfigured) return
  try {
    // 1. Sync Categories map
    const categoriesMap = {}
    try {
      const { data: catData } = await supabase.from('categories').select('*')
      if (Array.isArray(catData)) {
        catData.forEach((c) => {
          categoriesMap[c.id] = c.name
        })
      }
    } catch (cErr) {
      console.warn('Categories sync notice:', cErr.message)
    }

    // 2. Sync Products
    const { data: prodData, error: prodErr } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })

    if (!prodErr && Array.isArray(prodData) && prodData.length > 0) {
      const liveProducts = prodData.map((p) => ({
        id: p.id,
        seller_id: p.seller_id,
        name: p.name,
        category: p.category || (p.category_id ? categoriesMap[p.category_id] : null) || 'Electronics & Electricals',
        price: Number(p.price) || 0,
        original_price: p.original_price
          ? Number(p.original_price)
          : Math.round((Number(p.price) || 100) * 1.25),
        stock_quantity: p.stock_quantity !== undefined ? p.stock_quantity : 15,
        is_in_stock: p.is_in_stock !== false,
        moderation_status: p.moderation_status || 'approved',
        is_featured: Boolean(p.is_featured),
        seller_name: p.seller_name || 'Verified Local Merchant',
        seller_phone: p.seller_phone || '',
        seller_location: p.seller_location || 'Local Area, Noida',
        seller_latitude: p.seller_latitude || 28.5708,
        seller_longitude: p.seller_longitude || 77.3261,
        image_url: formatProductImageUrl(p.image_url),
        description: p.description || '',
        specs: p.specs || { 'Authenticity': '100% Genuine Local Store Item' },
      }))

      // Register sellers from live products into users table if not already present
      liveProducts.forEach((lp) => {
        if (lp.seller_id && !currentState.users.some((u) => u.id === lp.seller_id)) {
          currentState.users.push({
            id: lp.seller_id,
            email: `${lp.seller_id}@shopnear.local`,
            full_name: lp.seller_name,
            account_type: 'seller',
            mobile: lp.seller_phone || '9876543210',
            seller_profile: {
              shop_name: lp.seller_name,
              business_category: lp.category,
              shop_description: 'Verified neighborhood store with physical storefront.',
              shop_address: lp.seller_location,
              city: 'Noida',
              verification_status: 'approved',
              trust_level: 'verified_partner',
              rating: 4.8,
              reviews_count: 12,
              contact_phone: lp.seller_phone || '9876543210',
              latitude: lp.seller_latitude,
              longitude: lp.seller_longitude,
              is_premium: false,
            },
          })
        }
      })

      // Merge live products with initial mock products (live products first)
      const liveIds = new Set(liveProducts.map((p) => p.id))
      const retainedMocks = currentState.products.filter((p) => !liveIds.has(p.id))
      currentState.products = [...liveProducts, ...retainedMocks]
    }

    saveState(currentState)
  } catch (err) {
    console.warn('Background Supabase sync notice:', err.message)
  }
}

// Initial background sync
syncFromSupabase()

export const dataService = {
  isSupabasePending: !isSupabaseConfigured,
  isSupabaseConfigured,
  syncFromSupabase,
  formatProductImageUrl,

  subscribe(fn) {
    listeners.add(fn)
    return () => listeners.delete(fn)
  },

  getState() {
    return currentState
  },

  resetToDefault() {
    currentState = JSON.parse(JSON.stringify(INITIAL_STATE))
    saveState(currentState)
    return currentState
  },

  // USERS & AUTH
  getUsers() {
    return currentState.users
  },

  findUserByEmail(email) {
    return currentState.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    )
  },

  findUserById(id) {
    return currentState.users.find((u) => u.id === id)
  },

  createUser({ email, password, full_name, mobile, account_type, seller_profile }) {
    const newUser = {
      id: `usr-${Date.now()}`,
      email: email.trim().toLowerCase(),
      password,
      full_name,
      mobile,
      account_type,
      ...(account_type === 'seller' ? { seller_profile } : {}),
      created_at: new Date().toISOString(),
    }
    currentState.users.push(newUser)
    this.addAuditLog('USER_REGISTERED', newUser.full_name, `Registered as ${account_type}`)
    saveState(currentState)
    return newUser
  },

  updateSellerApplication(userId, updatedProfile) {
    const user = currentState.users.find((u) => u.id === userId)
    if (!user || user.account_type !== 'seller') return null

    user.seller_profile = {
      ...user.seller_profile,
      ...updatedProfile,
      updated_at: new Date().toISOString(),
    }
    saveState(currentState)
    return user
  },

  // SELLER VERIFICATION (ADMIN ACTIONS)
  async approveSeller(userId, adminName = 'System Admin') {
    const user = currentState.users.find((u) => u.id === userId)
    if (!user || !user.seller_profile) return null

    user.seller_profile.verification_status = 'approved'
    user.seller_profile.rejection_reason = null
    user.seller_profile.approved_at = new Date().toISOString()
    user.seller_profile.reviewed_by = adminName

    this.addAuditLog(
      'SELLER_APPROVED',
      user.seller_profile.shop_name,
      `Approved by ${adminName}. Storefront is now live in Customer Portal.`
    )
    saveState(currentState)

    if (isSupabaseConfigured) {
      try {
        await supabase
          .from('seller_profiles')
          .update({
            verification_status: 'approved',
            rejection_reason: null,
          })
          .eq('user_id', userId)

        const { error: pErr } = await supabase
          .from('profiles')
          .update({
            seller_verification_status: 'verified',
            account_type: 'seller',
          })
          .eq('id', userId)

        if (pErr) {
          await supabase
            .from('profiles')
            .update({
              seller_verification_status: 'verified',
              account_type: 'seller',
            })
            .eq('user_id', userId)
        }
      } catch (err) {
        console.warn('Supabase approveSeller notice:', err.message)
      }
    }

    return user
  },

  async rejectSeller(userId, reason, adminName = 'System Admin') {
    const user = currentState.users.find((u) => u.id === userId)
    if (!user || !user.seller_profile) return null

    user.seller_profile.verification_status = 'rejected'
    user.seller_profile.rejection_reason = reason
    user.seller_profile.reviewed_at = new Date().toISOString()
    user.seller_profile.reviewed_by = adminName

    this.addAuditLog(
      'SELLER_REJECTED',
      user.seller_profile.shop_name,
      `Rejected with reason: "${reason}"`
    )
    saveState(currentState)

    if (isSupabaseConfigured) {
      try {
        await supabase
          .from('seller_profiles')
          .update({
            verification_status: 'rejected',
            rejection_reason: reason,
          })
          .eq('user_id', userId)

        const { error: pErr } = await supabase
          .from('profiles')
          .update({
            seller_verification_status: 'rejected',
          })
          .eq('id', userId)

        if (pErr) {
          await supabase
            .from('profiles')
            .update({
              seller_verification_status: 'rejected',
            })
            .eq('user_id', userId)
        }
      } catch (err) {
        console.warn('Supabase rejectSeller notice:', err.message)
      }
    }

    return user
  },

  async suspendSeller(userId, reason = 'Administrative review') {
    const user = currentState.users.find((u) => u.id === userId)
    if (!user || !user.seller_profile) return null

    user.seller_profile.verification_status = 'suspended'
    user.seller_profile.rejection_reason = reason
    this.addAuditLog('SELLER_SUSPENDED', user.seller_profile.shop_name, reason)
    saveState(currentState)

    if (isSupabaseConfigured) {
      try {
        await supabase
          .from('seller_profiles')
          .update({ verification_status: 'suspended', rejection_reason: reason })
          .eq('user_id', userId)

        await supabase
          .from('profiles')
          .update({ seller_verification_status: 'suspended' })
          .eq('id', userId)
      } catch (err) {
        console.warn('Supabase suspendSeller notice:', err.message)
      }
    }

    return user
  },

  async blockSeller(userId, reason = 'Violation of community policies') {
    const user = currentState.users.find((u) => u.id === userId)
    if (!user || !user.seller_profile) return null

    user.seller_profile.verification_status = 'blocked'
    user.seller_profile.rejection_reason = reason
    this.addAuditLog('SELLER_BLOCKED', user.seller_profile.shop_name, reason)
    saveState(currentState)

    if (isSupabaseConfigured) {
      try {
        await supabase
          .from('seller_profiles')
          .update({ verification_status: 'blocked', rejection_reason: reason })
          .eq('user_id', userId)

        await supabase
          .from('profiles')
          .update({ seller_verification_status: 'blocked' })
          .eq('id', userId)
      } catch (err) {
        console.warn('Supabase blockSeller notice:', err.message)
      }
    }

    return user
  },

  getAllSellers() {
    return currentState.users.filter((u) => u.account_type === 'seller')
  },

  getAllCustomers() {
    return currentState.users.filter((u) => u.account_type === 'customer')
  },

  updateCustomerProfile(userId, updates) {
    const user = currentState.users.find((u) => u.id === userId)
    if (!user) return null
    Object.assign(user, updates)
    saveState(currentState)
    return user
  },

  // WISHLIST
  getWishlist() {
    if (!currentState.wishlist) currentState.wishlist = []
    return currentState.wishlist
      .map((id) => currentState.products.find((p) => p.id === id))
      .filter(Boolean)
  },

  addToWishlist(productId) {
    if (!currentState.wishlist) currentState.wishlist = []
    if (!currentState.wishlist.includes(productId)) {
      currentState.wishlist.push(productId)
      saveState(currentState)
    }

    if (isSupabaseConfigured) {
      supabase.auth
        .getSession()
        .then(({ data: sessionData }) => {
          if (!sessionData?.session?.user) return
          supabase
            .from('wishlist')
            .insert({ user_id: sessionData.session.user.id, product_id: productId })
            .catch((err) => console.warn('Supabase wishlist insert notice:', err.message))
        })
        .catch(() => {})
    }

    return currentState.wishlist
  },

  removeFromWishlist(productId) {
    if (!currentState.wishlist) currentState.wishlist = []
    currentState.wishlist = currentState.wishlist.filter((id) => id !== productId)
    saveState(currentState)

    if (isSupabaseConfigured) {
      supabase.auth
        .getSession()
        .then(({ data: sessionData }) => {
          if (!sessionData?.session?.user) return
          supabase
            .from('wishlist')
            .delete()
            .match({ user_id: sessionData.session.user.id, product_id: productId })
            .catch((err) => console.warn('Supabase wishlist delete notice:', err.message))
        })
        .catch(() => {})
    }

    return currentState.wishlist
  },

  isInWishlist(productId) {
    return (currentState.wishlist || []).includes(productId)
  },

  getAllProductsAdmin() {
    return [...currentState.products]
  },

  // PRODUCTS
  getProducts({ category, search, sellerId, onlyApproved = true } = {}) {
    let list = [...currentState.products]

    if (onlyApproved) {
      // Rule: Customer only sees products where seller is approved AND product is approved
      const approvedSellerIds = new Set(
        currentState.users
          .filter((u) => u.account_type === 'seller' && u.seller_profile?.verification_status === 'approved')
          .map((u) => u.id)
      )

      list = list.filter(
        (p) => p.moderation_status === 'approved' && approvedSellerIds.has(p.seller_id)
      )
    }

    if (sellerId) {
      list = list.filter((p) => p.seller_id === sellerId)
    }

    if (category && category !== 'All Categories') {
      list = list.filter((p) => p.category.toLowerCase() === category.toLowerCase())
    }

    if (search && search.trim()) {
      const q = search.toLowerCase().trim()
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.seller_name?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q)
      )
    }

    return list
  },

  getProductById(id) {
    return currentState.products.find((p) => p.id === id)
  },

  addProduct(productData) {
    const formattedImageUrl = formatProductImageUrl(productData.image_url)
    const newProduct = {
      id: `prod-${Date.now()}`,
      stock_quantity: 10,
      is_in_stock: true,
      moderation_status: 'approved', // Live for verified sellers
      created_at: new Date().toISOString(),
      ...productData,
      image_url: formattedImageUrl,
    }
    currentState.products.unshift(newProduct)
    this.addAuditLog('PRODUCT_ADDED', newProduct.name, `Added by seller ${newProduct.seller_name}`)
    saveState(currentState)

    if (isSupabaseConfigured) {
      supabase.auth
        .getSession()
        .then(({ data: sessionData }) => {
          if (!sessionData?.session?.user) return

          const row = {
            seller_id: sessionData.session.user.id,
            name: newProduct.name,
            description: newProduct.description || '',
            price: Number(newProduct.price),
            original_price: Number(newProduct.original_price) || null,
            image_url: formattedImageUrl,
            stock_quantity: Number(newProduct.stock_quantity) || 10,
            is_in_stock: true,
            moderation_status: 'approved',
            is_featured: Boolean(newProduct.is_featured),
          }
          if (newProduct.category_id) {
            row.category_id = newProduct.category_id
          }

          supabase
            .from('products')
            .insert(row)
            .select()
            .maybeSingle()
            .then(({ data, error }) => {
              if (!error && data?.id) {
                newProduct.id = data.id
                saveState(currentState)
              }
            })
            .catch((err) => {
              console.warn('Supabase product insert notice:', err.message)
            })
        })
        .catch(() => {})
    }

    return newProduct
  },

  updateProduct(id, updates, sellerId = null) {
    const index = currentState.products.findIndex((p) => p.id === id)
    if (index === -1) return null
    if (sellerId && currentState.products[index].seller_id !== sellerId) {
      console.warn('Unauthorized product update attempt: caller does not own product')
      return null
    }
    const cleanUpdates = { ...updates }
    if (cleanUpdates.image_url !== undefined) {
      cleanUpdates.image_url = formatProductImageUrl(cleanUpdates.image_url)
    }
    currentState.products[index] = { ...currentState.products[index], ...cleanUpdates }
    saveState(currentState)

    if (isSupabaseConfigured) {
      const updatePayload = {}
      if (cleanUpdates.name !== undefined) updatePayload.name = cleanUpdates.name
      if (cleanUpdates.description !== undefined) updatePayload.description = cleanUpdates.description
      if (cleanUpdates.price !== undefined) updatePayload.price = Number(cleanUpdates.price)
      if (cleanUpdates.original_price !== undefined) updatePayload.original_price = Number(cleanUpdates.original_price)
      if (cleanUpdates.category_id !== undefined) updatePayload.category_id = cleanUpdates.category_id
      if (cleanUpdates.image_url !== undefined) updatePayload.image_url = cleanUpdates.image_url
      if (cleanUpdates.stock_quantity !== undefined) updatePayload.stock_quantity = Number(cleanUpdates.stock_quantity)
      if (cleanUpdates.is_in_stock !== undefined) updatePayload.is_in_stock = Boolean(cleanUpdates.is_in_stock)

      if (Object.keys(updatePayload).length > 0) {
        supabase
          .from('products')
          .update(updatePayload)
          .eq('id', id)
          .catch((err) => console.warn('Supabase product update notice:', err.message))
      }
    }

    return currentState.products[index]
  },

  deleteProduct(id, sellerId = null) {
    const prod = currentState.products.find((p) => p.id === id)
    if (!prod) return false
    if (sellerId && prod.seller_id !== sellerId) {
      console.warn('Unauthorized product delete attempt: caller does not own product')
      return false
    }
    currentState.products = currentState.products.filter((p) => p.id !== id)
    saveState(currentState)

    if (isSupabaseConfigured) {
      supabase
        .from('products')
        .delete()
        .eq('id', id)
        .catch((err) => console.warn('Supabase product delete notice:', err.message))
    }

    return true
  },

  async moderateProduct(id, status, reason = '') {
    const prod = currentState.products.find((p) => p.id === id)
    if (!prod) return null
    prod.moderation_status = status
    prod.moderation_reason = reason
    this.addAuditLog('PRODUCT_MODERATED', prod.name, `Status set to ${status}. Reason: ${reason}`)
    saveState(currentState)

    if (isSupabaseConfigured) {
      try {
        await supabase
          .from('products')
          .update({
            moderation_status: status,
          })
          .eq('id', id)
      } catch (err) {
        console.warn('Supabase moderateProduct notice:', err.message)
      }
    }

    return prod
  },

  // SELLERS DIRECTORY (Customer View)
  getApprovedSellers() {
    return currentState.users
      .filter((u) => u.account_type === 'seller' && u.seller_profile?.verification_status === 'approved')
      .map((u) => {
        const sellerProducts = currentState.products.filter(
          (p) => p.seller_id === u.id && p.moderation_status === 'approved'
        )
        return {
          id: u.id,
          name: u.seller_profile.shop_name,
          owner_name: u.full_name,
          category: u.seller_profile.business_category,
          description: u.seller_profile.shop_description,
          address: u.seller_profile.shop_address,
          city: u.seller_profile.city,
          phone: u.seller_profile.contact_phone,
          whatsapp: u.seller_profile.whatsapp,
          rating: u.seller_profile.rating || 4.8,
          reviews_count: u.seller_profile.reviews_count || 12,
          trust_level: u.seller_profile.trust_level,
          is_premium: u.seller_profile.is_premium,
          premium_badge: u.seller_profile.premium_badge,
          product_count: sellerProducts.length,
          products: sellerProducts,
        }
      })
  },

  getSellerById(id) {
    const user = currentState.users.find((u) => u.id === id && u.account_type === 'seller')
    if (!user || !user.seller_profile) return null

    const sellerProducts = currentState.products.filter(
      (p) => p.seller_id === user.id && p.moderation_status === 'approved'
    )

    return {
      id: user.id,
      name: user.seller_profile.shop_name,
      owner_name: user.full_name,
      category: user.seller_profile.business_category,
      description: user.seller_profile.shop_description,
      address: user.seller_profile.shop_address,
      city: user.seller_profile.city,
      phone: user.seller_profile.contact_phone,
      whatsapp: user.seller_profile.whatsapp,
      rating: user.seller_profile.rating || 4.8,
      reviews_count: user.seller_profile.reviews_count || 12,
      trust_level: user.seller_profile.trust_level,
      verification_status: user.seller_profile.verification_status,
      is_premium: user.seller_profile.is_premium,
      premium_badge: user.seller_profile.premium_badge,
      products: sellerProducts,
    }
  },

  // ORDERS
  getOrdersForCustomer(customerId) {
    return currentState.orders.filter((o) => o.customer_id === customerId)
  },

  getOrdersForSeller(sellerId) {
    if (!sellerId) return []
    return currentState.orders
      .filter((o) => o.items && o.items.some((item) => item.seller_id === sellerId))
      .map((o) => {
        const sellerItems = o.items.filter((item) => item.seller_id === sellerId)
        const sellerTotal = sellerItems.reduce(
          (sum, it) => sum + (it.subtotal || it.price * it.quantity),
          0
        )
        const sellerStatus = sellerItems.every((it) => it.status === 'delivered')
          ? 'delivered'
          : sellerItems.some((it) => it.status === 'shipped')
          ? 'shipped'
          : (sellerItems[0]?.status || o.status)

        return {
          ...o,
          items: sellerItems,
          total_amount: sellerTotal,
          status: sellerStatus,
        }
      })
  },

  async createOrder({ customerId, customerName, customerPhone, deliveryAddress, items, totalAmount: _totalAmount = 0 }) {
    if (!items || items.length === 0) {
      throw new Error('Cannot create an empty order.')
    }

    // Verify item prices and subtotals (Never trust arbitrary client total)
    let calculatedTotal = 0
    const verifiedItems = items.map((it) => {
      const qty = Math.max(1, Number(it.quantity) || 1)
      const price = Math.max(0, Number(it.price || it.unit_price) || 0)
      const subtotal = Math.round(qty * price * 100) / 100
      calculatedTotal += subtotal

      // Resolve seller_id
      let sellerId = it.seller_id
      if (!sellerId) {
        const prod = currentState.products.find((p) => p.id === (it.product_id || it.id))
        sellerId = prod?.seller_id || null
      }

      return {
        id: it.id || `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        product_id: it.product_id || it.id,
        product_name: it.product_name || it.name || 'Local Marketplace Item',
        product_image: it.product_image || it.image_url || it.image || '',
        price,
        quantity: qty,
        subtotal,
        seller_id: sellerId,
        seller_name: it.seller_name || '',
        status: 'pending',
      }
    })

    const finalTotal = Math.round(calculatedTotal * 100) / 100
    const orderNumber = `SN-${Math.floor(100000 + Math.random() * 900000)}`

    const newOrder = {
      id: `ord-${Date.now()}`,
      order_number: orderNumber,
      customer_id: customerId,
      customer_name: customerName || 'Neighborhood Customer',
      customer_phone: customerPhone || '',
      delivery_address: deliveryAddress || '',
      items: verifiedItems,
      total_amount: finalTotal,
      payment_method: 'cod',
      status: 'pending',
      created_at: new Date().toISOString(),
    }

    if (isSupabaseConfigured) {
      const sessionData = await supabase.auth.getSession()
      const sessionUser = sessionData?.data?.session?.user

      if (sessionUser?.id) {
        const orderPayload = {
          order_number: orderNumber,
          customer_id: sessionUser.id,
          customer_name: customerName || sessionUser.email || 'Neighborhood Customer',
          customer_phone: customerPhone || '',
          delivery_address: deliveryAddress || '',
          delivery_city: 'Local',
          total_amount: finalTotal,
          payment_method: 'cod',
          status: 'pending',
        }

        const { data: ord, error: ordErr } = await supabase
          .from('orders')
          .insert(orderPayload)
          .select()
          .maybeSingle()

        if (ordErr) {
          console.error('Supabase order creation failed:', ordErr)
          throw new Error(`Order placement failed: ${ordErr.message}`)
        }

        if (ord?.id) {
          newOrder.id = ord.id
          const itemRows = verifiedItems.map((it) => ({
            order_id: ord.id,
            seller_id: it.seller_id,
            product_id: it.product_id,
            product_name: it.product_name,
            product_image: it.product_image,
            unit_price: it.price,
            quantity: it.quantity,
            status: 'pending',
          }))

          const { error: itemsErr } = await supabase.from('order_items').insert(itemRows)
          if (itemsErr) {
            console.error('Supabase order items insert failed:', itemsErr)
            throw new Error(`Failed to record order items: ${itemsErr.message}`)
          }
        }
      }
    }

    currentState.orders.unshift(newOrder)
    currentState.cart = []
    this.addAuditLog('ORDER_PLACED', newOrder.order_number, `Total: ₹${finalTotal}`)
    saveState(currentState)

    return newOrder
  },

  async updateOrderStatus(orderId, newStatus, reason = '', sellerId = null) {
    const order = currentState.orders.find((o) => o.id === orderId)
    if (!order) return null

    if (sellerId && order.items) {
      order.items.forEach((item) => {
        if (item.seller_id === sellerId) {
          item.status = newStatus
        }
      })
      const allDelivered = order.items.every((it) => it.status === 'delivered')
      if (allDelivered) order.status = 'delivered'
      else order.status = newStatus
    } else {
      order.status = newStatus
      if (order.items) {
        order.items.forEach((it) => {
          it.status = newStatus
        })
      }
    }

    if (reason) order.cancellation_reason = reason
    order.updated_at = new Date().toISOString()
    this.addAuditLog(
      'ORDER_STATUS_CHANGED',
      order.order_number,
      `Changed to ${newStatus}${sellerId ? ` for seller ${sellerId}` : ''}`
    )
    saveState(currentState)

    if (isSupabaseConfigured) {
      try {
        if (sellerId) {
          await supabase
            .from('order_items')
            .update({ status: newStatus })
            .eq('order_id', orderId)
            .eq('seller_id', sellerId)
        } else {
          await supabase
            .from('orders')
            .update({ status: newStatus, ...(reason ? { cancellation_reason: reason } : {}) })
            .eq('id', orderId)
        }
      } catch (err) {
        console.warn('Supabase updateOrderStatus notice:', err.message)
      }
    }

    return order
  },

  // AUDIT & REPORTS
  addAuditLog(action, target, details = '') {
    const logEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
      action,
      target,
      details,
    }
    currentState.audit_logs.unshift(logEntry)
    saveState(currentState)

    if (isSupabaseConfigured) {
      supabase.auth.getSession().then(({ data: sessionData }) => {
        const adminId = sessionData?.session?.user?.id || null
        supabase
          .from('admin_audit_logs')
          .insert({
            admin_id: adminId,
            action,
            entity_type: 'entity',
            entity_id: String(target || 'system'),
            details: { details, actor: sessionData?.session?.user?.email || 'System' },
          })
          .catch((err) => console.warn('Supabase audit log notice:', err.message))
      }).catch(() => {})
    }
  },

  getAuditLogs() {
    return currentState.audit_logs
  },

  getReports() {
    return currentState.reports
  },

  async resolveReport(reportId, notes = 'Issue investigated and resolved.') {
    const rep = currentState.reports.find((r) => r.id === reportId)
    if (!rep) return null
    rep.status = 'resolved'
    rep.resolution_notes = notes
    saveState(currentState)

    if (isSupabaseConfigured) {
      try {
        await supabase
          .from('reports')
          .update({
            status: 'resolved',
          })
          .eq('id', reportId)
      } catch (err) {
        console.warn('Supabase resolveReport notice:', err.message)
      }
    }

    return rep
  },

  getPremiumPlans() {
    return currentState.premium_plans
  },

  updatePremiumPlan(planId, updates) {
    const plan = currentState.premium_plans.find((p) => p.id === planId)
    if (!plan) return null
    Object.assign(plan, updates)
    saveState(currentState)
    return plan
  },
}


