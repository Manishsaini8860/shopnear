// ==============================================================================
// ShopNear: Authentication Service
// Handles role-based authentication, Supabase Auth sessions, and local fallback.
// ==============================================================================

import { dataService } from './dataService.js'
import { supabase, isSupabaseConfigured } from '../supabase.js'

const AUTH_STORAGE_KEY = 'shopnear_current_user'

export const authService = {
  getCurrentUser() {
    try {
      const raw = localStorage.getItem(AUTH_STORAGE_KEY)
      if (raw) {
        const cached = JSON.parse(raw)
        // Refresh from local state if available
        const fresh = dataService.findUserById(cached.id)
        if (fresh) {
          return fresh
        }
        return cached
      }
    } catch (err) {
      console.warn('Error reading auth session', err)
    }
    return null
  },

  setCurrentUser(user) {
    if (!user) {
      localStorage.removeItem(AUTH_STORAGE_KEY)
    } else {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user))
    }
  },

  async login(email, password) {
    const cleanEmail = email.trim().toLowerCase()

    // 1. FAST-PATH: Local mock demo accounts (@shopnear.local) - STRICTLY DEV ONLY
    // Preserves instant evaluation for local tests; completely disabled in production builds.
    if (import.meta.env.DEV && cleanEmail.endsWith('@shopnear.local')) {
      const localUser = dataService.findUserByEmail(cleanEmail)
      if (!localUser) {
        throw new Error('Demo account not found in local system.')
      }
      if (localUser.password !== password) {
        throw new Error('Incorrect password for demo account.')
      }
      this.setCurrentUser(localUser)
      return localUser
    }

    // 2. PRIMARY: Real Supabase Auth authentication
    if (isSupabaseConfigured) {
      try {
        const { data: authResult, error: authError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        })

        if (!authError && authResult?.user) {
          // Fetch linked profile from PostgreSQL 'profiles' table (id references auth.users.id)
          let profile = null
          try {
            const { data: profData, error: profErr } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', authResult.user.id)
              .maybeSingle()

            if (!profErr && profData) {
              profile = profData
            } else {
              // Backward-compatibility fallback for schemas with user_id column
              const { data: legacyProf } = await supabase
                .from('profiles')
                .select('*')
                .eq('user_id', authResult.user.id)
                .maybeSingle()
              profile = legacyProf
            }
          } catch (pErr) {
            console.warn('Could not fetch user profile from Supabase:', pErr.message)
          }

          const accountType =
            profile?.account_type ||
            authResult.user.user_metadata?.account_type ||
            'customer'

          // If seller, fetch dedicated merchant details from seller_profiles
          let sellerProfile = null
          if (accountType === 'seller') {
            try {
              const { data: spData } = await supabase
                .from('seller_profiles')
                .select('*')
                .eq('user_id', authResult.user.id)
                .maybeSingle()

              if (spData) {
                sellerProfile = {
                  shop_name: spData.shop_name || profile?.shop_name || 'My Local Shop',
                  business_category: spData.category || profile?.business_category || 'General Store',
                  shop_description: spData.description || '',
                  shop_address: spData.address || '',
                  city: spData.city || 'Local Area',
                  verification_status: spData.verification_status || profile?.seller_verification_status || 'pending',
                  trust_level: spData.trust_level || profile?.seller_trust_level || 'basic',
                  contact_phone: spData.phone || profile?.phone || profile?.mobile || '',
                  rejection_reason: spData.rejection_reason || null,
                }
              }
            } catch (spErr) {
              console.warn('Could not fetch seller_profiles:', spErr.message)
            }

            if (!sellerProfile) {
              sellerProfile = {
                shop_name: profile?.shop_name || 'My Local Shop',
                business_category: profile?.business_category || 'General Store',
                verification_status: profile?.seller_verification_status || 'pending',
                trust_level: profile?.seller_trust_level || 'basic',
                contact_phone: profile?.phone || profile?.mobile || '',
                rejection_reason: profile?.rejection_reason || null,
              }
            }
          }

          const appUser = {
            id: authResult.user.id,
            email: authResult.user.email,
            full_name:
              profile?.full_name ||
              authResult.user.user_metadata?.full_name ||
              cleanEmail.split('@')[0],
            mobile: profile?.phone || profile?.mobile || authResult.user.user_metadata?.mobile || '',
            account_type: accountType,
            delivery_address: profile?.address || '',
            ...(accountType === 'seller' ? { seller_profile: sellerProfile } : {}),
          }

          this.setCurrentUser(appUser)
          return appUser
        }

        if (authError) {
          // Strictly DEV-only mock fallback
          if (import.meta.env.DEV) {
            const fallbackUser = dataService.findUserByEmail(cleanEmail)
            if (fallbackUser && fallbackUser.password === password) {
              this.setCurrentUser(fallbackUser)
              return fallbackUser
            }
          }
          throw new Error(authError.message || 'Login failed. Please check your credentials.')
        }
      } catch (err) {
        // If network or Supabase exception, check local storage fallback strictly in DEV
        if (import.meta.env.DEV) {
          const fallbackUser = dataService.findUserByEmail(cleanEmail)
          if (fallbackUser && fallbackUser.password === password) {
            this.setCurrentUser(fallbackUser)
            return fallbackUser
          }
        }
        throw err
      }
    }

    // 3. FALLBACK: Pure local mock mode (STRICTLY DEV ONLY)
    if (import.meta.env.DEV) {
      const user = dataService.findUserByEmail(cleanEmail)
      if (!user) {
        throw new Error('No account found with this email address.')
      }
      if (user.password !== password) {
        throw new Error('Incorrect password. Please try again.')
      }
      this.setCurrentUser(user)
      return user
    }

    throw new Error('Supabase authentication is not configured.')
  },

  async signupCustomer({ full_name, email, mobile, password, delivery_address }) {
    const cleanEmail = email.trim().toLowerCase()

    if (isSupabaseConfigured) {
      try {
        const { data: authResult, error: authError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { full_name, mobile, account_type: 'customer' },
          },
        })

        if (!authError && authResult?.user) {
          // Attempt to insert/upsert row into profiles table (id = user UUID)
          try {
            await supabase.from('profiles').upsert(
              {
                id: authResult.user.id,
                email: cleanEmail,
                full_name,
                phone: mobile || '',
                account_type: 'customer',
              },
              { onConflict: 'id' }
            )
          } catch (pErr) {
            console.warn('Notice: Could not insert profile row:', pErr.message)
          }

          const appUser = {
            id: authResult.user.id,
            email: cleanEmail,
            full_name,
            mobile: mobile || '',
            account_type: 'customer',
            delivery_address: delivery_address || '',
          }

          this.setCurrentUser(appUser)
          // Register in local cache for immediate synchronous retrieval
          dataService.createUser({
            id: appUser.id,
            email: cleanEmail,
            password,
            full_name,
            mobile,
            account_type: 'customer',
            delivery_address: delivery_address || '',
          })
          return appUser
        }

        if (authError) {
          console.warn('Supabase customer signup returned error, using local fallback:', authError.message)
        }
      } catch (err) {
        console.warn('Supabase customer signup exception, using local fallback:', err.message)
      }
    }

    // Fallback local registration (Strictly DEV only)
    if (!import.meta.env.DEV) {
      throw new Error('Customer registration failed. Please try again.')
    }

    const existing = dataService.findUserByEmail(cleanEmail)
    if (existing) {
      throw new Error('An account with this email address already exists. Please log in.')
    }

    const newUser = dataService.createUser({
      email: cleanEmail,
      password,
      full_name,
      mobile,
      account_type: 'customer',
      delivery_address: delivery_address || '',
    })

    this.setCurrentUser(newUser)
    return newUser
  },

  async applyAsSeller({
    full_name,
    email,
    mobile,
    password,
    shop_name,
    business_category,
    shop_description,
    shop_address,
    city,
    documents = [],
  }) {
    const cleanEmail = email.trim().toLowerCase()

    if (isSupabaseConfigured) {
      try {
        const { data: authResult, error: authError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              full_name,
              mobile,
              account_type: 'seller',
              shop_name,
            },
          },
        })

        if (!authError && authResult?.user) {
          try {
            await supabase.from('profiles').upsert(
              {
                id: authResult.user.id,
                email: cleanEmail,
                full_name,
                phone: mobile || '',
                account_type: 'seller',
                seller_verification_status: 'pending',
                seller_trust_level: 'basic',
              },
              { onConflict: 'id' }
            )

            await supabase.from('seller_profiles').upsert(
              {
                user_id: authResult.user.id,
                shop_name,
                description: shop_description || '',
                category: business_category || 'General Store',
                phone: mobile || '',
                address: shop_address || '',
                city: city || 'Local Area',
                verification_status: 'pending',
                trust_level: 'basic',
              },
              { onConflict: 'user_id' }
            )
          } catch (pErr) {
            console.warn('Notice: Could not insert seller profile row:', pErr.message)
          }

          const seller_profile = {
            shop_name,
            business_category: business_category || 'General Store',
            shop_description,
            shop_address,
            city: city || 'Local Area',
            contact_phone: mobile,
            whatsapp: mobile,
            verification_status: 'pending', // Strict: always starts as pending!
            trust_level: 'basic',
            rejection_reason: null,
            documents: documents.length > 0 ? documents : [
              { name: 'Business_Document.pdf', type: 'business_license', status: 'pending' },
            ],
            applied_at: new Date().toISOString(),
          }

          const appUser = {
            id: authResult.user.id,
            email: cleanEmail,
            full_name,
            mobile,
            account_type: 'seller',
            seller_profile,
          }

          this.setCurrentUser(appUser)
          dataService.createUser({
            id: appUser.id,
            email: cleanEmail,
            password,
            full_name,
            mobile,
            account_type: 'seller',
            seller_profile,
          })
          return appUser
        }

        if (authError) {
          console.warn('Supabase seller signup returned error, using local fallback:', authError.message)
        }
      } catch (err) {
        console.warn('Supabase seller signup exception, using local fallback:', err.message)
      }
    }

    // Fallback local application (Strictly DEV only)
    if (!import.meta.env.DEV) {
      throw new Error('Seller application failed. Please try again.')
    }

    const existing = dataService.findUserByEmail(cleanEmail)
    if (existing) {
      throw new Error('An account with this email address already exists. Please log in.')
    }

    const seller_profile = {
      shop_name,
      business_category: business_category || 'General Store',
      shop_description,
      shop_address,
      city: city || 'Local Area',
      contact_phone: mobile,
      whatsapp: mobile,
      verification_status: 'pending',
      trust_level: 'basic',
      rejection_reason: null,
      documents: documents.length > 0 ? documents : [
        { name: 'Business_Document.pdf', type: 'business_license', status: 'pending' },
      ],
      applied_at: new Date().toISOString(),
    }

    const newUser = dataService.createUser({
      email: cleanEmail,
      password,
      full_name,
      mobile,
      account_type: 'seller',
      seller_profile,
    })

    this.setCurrentUser(newUser)
    return newUser
  },

  async logout() {
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut()
      } catch (err) {
        console.warn('Supabase signOut notice:', err.message)
      }
    }
    this.setCurrentUser(null)
  },

  // Role Redirection Logic
  getDestinationForUser(user) {
    if (!user) return '/'

    if (user.account_type === 'admin') {
      return '/admin'
    }

    if (user.account_type === 'seller') {
      const status = user.seller_profile?.verification_status || 'pending'
      if (status === 'approved' || status === 'verified') {
        return '/seller'
      }
      if (status === 'rejected') {
        return '/seller/application-status'
      }
      // 'pending', 'suspended', or other
      return '/seller/pending'
    }

    return '/customer'
  },
}
