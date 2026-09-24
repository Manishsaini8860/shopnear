import { useEffect, useState } from 'react'
import { AuthContext } from './auth-context'
import { authService } from './services/authService'
import { dataService } from './services/dataService'
import { supabase, isSupabaseConfigured } from './supabase'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const current = authService.getCurrentUser()
    setUser(current)
    setLoading(false)

    // Listen to Supabase auth state changes if configured
    let subscription = null
    if (isSupabaseConfigured) {
      const { data } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_OUT') {
          setUser(null)
          authService.setCurrentUser(null)
        } else if (event === 'SIGNED_IN' && session?.user) {
          const cached = authService.getCurrentUser()
          if (!cached || cached.id === session.user.id) {
            try {
              let prof = null
              const { data: profData, error: profErr } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', session.user.id)
                .maybeSingle()

              if (!profErr && profData) {
                prof = profData
              } else {
                const { data: legacyProf } = await supabase
                  .from('profiles')
                  .select('*')
                  .eq('user_id', session.user.id)
                  .maybeSingle()
                prof = legacyProf
              }

              const accountType = prof?.account_type || session.user.user_metadata?.account_type || 'customer'

              let sellerProfile = null
              if (accountType === 'seller') {
                try {
                  const { data: spData } = await supabase
                    .from('seller_profiles')
                    .select('*')
                    .eq('user_id', session.user.id)
                    .maybeSingle()

                  if (spData) {
                    sellerProfile = {
                      shop_name: spData.shop_name || prof?.shop_name || 'My Local Shop',
                      business_category: spData.category || prof?.business_category || 'General Store',
                      shop_description: spData.description || '',
                      shop_address: spData.address || '',
                      city: spData.city || 'Local Area',
                      verification_status: spData.verification_status || prof?.seller_verification_status || 'pending',
                      trust_level: spData.trust_level || prof?.seller_trust_level || 'basic',
                      contact_phone: spData.phone || prof?.phone || prof?.mobile || '',
                      rejection_reason: spData.rejection_reason || null,
                    }
                  }
                } catch (spErr) {
                  console.warn('Could not fetch seller_profiles onAuthStateChange:', spErr.message)
                }

                if (!sellerProfile) {
                  sellerProfile = {
                    shop_name: prof?.shop_name || 'My Local Shop',
                    business_category: prof?.business_category || 'General Store',
                    verification_status: prof?.seller_verification_status || 'pending',
                    trust_level: prof?.seller_trust_level || 'basic',
                    contact_phone: prof?.phone || prof?.mobile || '',
                    rejection_reason: prof?.rejection_reason || null,
                  }
                }
              }

              const appUser = {
                id: session.user.id,
                email: session.user.email,
                full_name: prof?.full_name || session.user.user_metadata?.full_name || session.user.email.split('@')[0],
                mobile: prof?.phone || prof?.mobile || session.user.user_metadata?.mobile || '',
                account_type: accountType,
                delivery_address: prof?.address || '',
                ...(accountType === 'seller' ? { seller_profile: sellerProfile } : {}),
              }
              setUser(appUser)
              authService.setCurrentUser(appUser)
            } catch (err) {
              console.warn('Profile sync notice onAuthStateChange:', err)
            }
          }
        }
      })
      subscription = data?.subscription
    }

    return () => {
      if (subscription?.unsubscribe) subscription.unsubscribe()
    }
  }, [])

  function refreshUser() {
    const current = authService.getCurrentUser()
    setUser(current ? { ...current } : null)
    return current
  }

  async function login(email, password) {
    const loggedInUser = await authService.login(email, password)
    setUser(loggedInUser)
    return loggedInUser
  }

  async function signupCustomer(data) {
    const newUser = await authService.signupCustomer(data)
    setUser(newUser)
    return newUser
  }

  async function applyAsSeller(data) {
    const newSeller = await authService.applyAsSeller(data)
    setUser(newSeller)
    return newSeller
  }

  async function logout() {
    await authService.logout()
    setUser(null)
  }

  const profile = user
    ? {
        id: user.id,
        user_id: user.id,
        email: user.email,
        full_name: user.full_name,
        mobile: user.mobile,
        account_type: user.account_type,
        address: user.delivery_address,
        ...(user.account_type === 'seller' ? user.seller_profile : {}),
      }
    : null

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        login,
        signupCustomer,
        applyAsSeller,
        logout,
        refreshUser,
        isSupabasePending: dataService.isSupabasePending,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
