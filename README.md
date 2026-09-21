# ShopNear — Hyper-Local Shopping Discovery & Comparison Platform

ShopNear connects neighborhood shoppers with verified local merchants and makers. Customers can discover nearby stores within a 10 km radius, compare prices, warranties, and stock availability side-by-side, and decide whether to order online via Cash on Delivery (COD) or visit the physical shop in person.

---

## Key Value Propositions
- **Transparent Local Comparison**: Compare prices, distance, stock levels, and offline availability across nearby shops without walking from store to store.
- **Strict Merchant Verification**: Every merchant undergoes KYC, physical address verification, and trade license audits before storefronts become visible to customers.
- **Zero Fake Ratings**: Only verified customers who placed completed orders can leave product ratings.
- **Physical Storefront Integration**: Get real-time directions, store hours, and walk-in inspection confirmation before buying.
- **Future-Ready Monetization**: Featured radius spotlights and golden partner badges available exclusively to approved, active sellers.

---

## 4-Portal Architecture

```
ShopNear Application
├── 1. Public Landing Area (/)
│   ├── Minimal Headline & Value Propositions
│   ├── About Page (/about)
│   ├── Role Selection (/signup)
│   └── Multi-Role Login (/login)
│
├── 2. Customer Portal (/customer)
│   ├── Local Discovery & Search Hub
│   ├── Nearby Products Catalog (/customer/products)
│   ├── Side-by-Side Comparison Matrix (/customer/compare)
│   ├── Verified Merchant Directory (/customer/sellers)
│   ├── Shopping Cart & COD Checkout (/customer/checkout)
│   ├── Order Tracking & Cancellation (/customer/orders)
│   └── Saved Items Wishlist (/customer/wishlist)
│
├── 3. Seller Portal (/seller)
│   ├── Gated Application Review (/seller/pending)
│   ├── Rejection Feedback & Resubmission (/seller/application-status)
│   ├── Approved Merchant Dashboard (/seller)
│   ├── Inventory & Stock Management (/seller/products)
│   ├── Order Fulfillment Pipeline (/seller/orders)
│   └── Premium Promotion Preview (/seller/premium)
│
└── 4. Private Admin Portal (/admin)
    ├── Governance Control Center (/admin)
    ├── Merchant Verification Queue (/admin/applications)
    ├── Product Catalog Moderation (/admin/products)
    ├── Merchant Suspensions & Blocks (/admin/sellers)
    ├── Customer Accounts Directory (/admin/customers)
    ├── Community Incident Reports (/admin/reports)
    └── System Audit Logs (/admin/audit)
```

---

## Quick Start (Local Development)

### 1. Installation
```bash
# Clone or navigate to project directory
cd c:\ShopNear\ShopNear\ShopNear

# Install dependencies
npm install
```

### 2. Run the Development Server
```bash
npm run dev
```
The application will launch on `http://127.0.0.1:5173`.

### 3. Build & Lint
```bash
# Production build
npm run build

# Fast Oxlint check
npm run lint
```

---

## Instant Demo Sign-In (Local Preview Mode)

In local preview mode, the app operates with full `localStorage` persistence and pre-seeded accounts. On the `/login` screen, click any of the instant demo chips:

| Role | Email | Password | Landing Portal | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **Customer** | `customer@shopnear.local` | `CustomerPass123!` | `/customer` | Browse catalog, compare products, place COD orders |
| **Approved Seller** | `seller@shopnear.local` | `SellerPass123!` | `/seller` | Manage products, toggle stock, fulfill incoming orders |
| **Pending Seller** | `pending_seller@shopnear.local` | `PendingPass123!` | `/seller/pending` | Verify gated state; live selling locked until approved |
| **Rejected Seller** | `rejected_seller@shopnear.local` | `RejectPass123!` | `/seller/application-status` | View reviewer feedback and submit revised application |
| **Administrator** | `admin@shopnear.local` | `AdminPass123!` | `/admin` | Review KYC queue, approve/reject sellers, moderate products |

---

## Role-Based Route Protection Matrix

| Route Namespace | Allowed Role | Unauthorized Handling |
| :--- | :--- | :--- |
| `/customer/*` | `customer` | Guests → `/login`; Sellers/Admins → own portal |
| `/seller/*` | `seller` (`approved`) | Pending sellers → `/seller/pending`; Rejected → `/seller/application-status` |
| `/admin/*` | `admin` | Non-admin users redirected to their respective portal |
| `/login`, `/` | Guests only | Authenticated users automatically redirected to their portal |

---

## Connecting to Live Supabase Backend

Follow the detailed step-by-step instructions in:
- [`SUPABASE_MANUAL_CHECKLIST.md`](./SUPABASE_MANUAL_CHECKLIST.md)
- [`supabase/migrations/20260916_new_architecture.sql`](./supabase/migrations/20260916_new_architecture.sql)
- [`.env.example`](./.env.example)

---

## Tech Stack
- **Frontend**: React 19, React Router 7, Vite 8
- **Styling**: Custom CSS3 design system with responsive tokens
- **Data Adapter**: Unified local simulation service (`dataService.js`) with Supabase client bindings (`supabase.js`)
- **Database (Target)**: PostgreSQL 15+ via Supabase with Row-Level Security (RLS)
- **Quality & Automation**: Oxlint, Puppeteer Core, Chrome Headless

---

## Deployment
ShopNear is configured for deployment to Vercel with single-page application (SPA) rewrites via `vercel.json`.
