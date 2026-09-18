# ShopNear — Setup Guide & Architecture Reference

## 1. Architectural Principles

ShopNear is architected around 5 core design tenets:
1. **Strict Separation of User Portals**: Guests, Customers, Verified Sellers, and Platform Administrators have dedicated layout shells, distinct navigation items, and strict route barriers.
2. **Verification Before Visibility**: A merchant cannot be discovered, searched, or visited by customers until their physical store and KYC documentation have been audited and approved by an administrator.
3. **Data Service Abstraction**: All components query data and dispatch state mutations exclusively through `src/services/dataService.js` and `src/services/authService.js`. No component is tightly coupled to raw database queries, making migration to remote Supabase seamless.
4. **Side-by-Side Transparency**: The product comparison matrix (`/customer/compare`) enables buyers to evaluate pricing, store location distance, offline walk-in viability, and warranty side-by-side.
5. **No Fake Claims**: No fake payment successes, artificial reviews, or fabricated metrics. Monetization features are honestly presented as *"Coming Soon"* until payment gateway integration is configured.

---

## 2. Directory Structure

```
c:\ShopNear\ShopNear\ShopNear\
├── .env.example                          # Environment variable template
├── SUPABASE_MANUAL_CHECKLIST.md         # Manual Supabase deployment checklist
├── README.md                             # Project overview and quick start
├── SETUP_GUIDE.md                        # Architecture & engineering reference
│
├── src/
│   ├── assets/                          # Static branding & assets
│   ├── components/
│   │   ├── common/                      # Shared banner & UI controls
│   │   │   └── AccessBanner.jsx         # Status banner indicating local mode
│   │   └── layouts/                     # 4 Layout shells
│   │       ├── PublicLayout.jsx         # Minimal guest shell
│   │       ├── CustomerLayout.jsx       # Customer marketplace topbar
│   │       ├── SellerLayout.jsx         # Merchant sidebar shell
│   │       └── AdminLayout.jsx          # Private admin control shell
│   │
│   ├── pages/
│   │   ├── public/                      # Public routes (Landing, About, 404)
│   │   ├── auth/                        # Login, Register, Merchant Onboarding
│   │   ├── customer/                    # 12 Customer marketplace views
│   │   ├── seller/                      # 9 Seller portal views & status pages
│   │   └── admin/                       # 8 Admin governance views
│   │
│   ├── services/
│   │   ├── authService.js               # Multi-role authentication & session logic
│   │   └── dataService.js               # Centralized data operations & persistence
│   │
│   ├── App.css                          # Unified CSS design system
│   ├── App.jsx                          # Route definitions & guards
│   ├── AuthContext.jsx                  # Reactive auth state provider
│   ├── ProtectedRoute.jsx               # Role & verification status guard
│   └── supabase.js                      # Supabase client singleton with fallbacks
│
└── supabase/
    └── migrations/
        └── 20260916_new_architecture.sql # PostgreSQL schema & RLS policies
```

---

## 3. Running Automated Tests

To run the end-to-end Puppeteer browser test suite:
```bash
# Ensure dev server is running on port 5173
npm run dev

# In another terminal, run the automated E2E test suite
npm run test:e2e
```
The script will test:
1. Public Landing page and guest route protections
2. Customer login, catalog browse, product comparison, cart, and COD checkout
3. Pending seller status gate and rejected seller resubmission form
4. Approved seller dashboard, inventory management, and orders queue
5. Private admin portal, KYC queue, product moderation, and audit trail
6. Mobile viewport responsiveness (375x812)
7. Console error logging (verifies 0 runtime exceptions)

