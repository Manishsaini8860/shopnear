# ShopNear Master Route Inventory & Multi-Viewport Assessment

**Project:** ShopNear Local Marketplace  
**Base URL:** `http://127.0.0.1:3000` (Production preview via Vite)  
**Production URL:** `https://shopnear-1f91.onbelmo.uk/`  
**Git Branch:** `main` (commit `5a8418e`)  
**Audit Scope:** 31 routes x 7 viewport profiles = 217 total page evaluations  
**Audit Execution Date:** 2026-09-24  

---

## 1. Multi-Viewport Profiles Evaluated

Every single route was rendered and evaluated across the following 7 standard viewports:

| Profile Key | Viewport Dimensions | Target Device / Media Profile |
|---|---|---|
| `desktop_1920` | 1920 x 1080 | Ultra-wide / 1080p full desktop display |
| `desktop_1440` | 1440 x 900 | Standard desktop / MacBook Pro 15" / large laptop |
| `desktop_1280` | 1280 x 800 | Standard laptop display / 720p widescreen |
| `tablet_landscape_1024` | 1024 x 768 | iPad / Android tablet landscape |
| `tablet_portrait_768` | 768 x 1024 | iPad portrait / medium tablet |
| `mobile_412` | 412 x 915 | Samsung Galaxy S20/S21 / Google Pixel large |
| `mobile_375` | 375 x 812 | iPhone 12/13/14 Mini / compact mobile baseline |

---

## 2. Complete 31-Route Inventory & Verification Status

### A. Public Routes (5 Routes)

| # | Route Path | Component File | Auth/Role | Viewport Overflows | High-Res Screenshot Artifact | Status |
|---|---|---|---|---|---|---|
| 1 | `/` | `src/pages/public/LandingPage.jsx` | Public / Guest | 0 across 7 viewports | `product-success-audit/01_landing_desktop_1440.png`, `01_landing_mobile_375.png` | PASS |
| 2 | `/about` | `src/pages/public/AboutPage.jsx` | Public / Guest | 0 across 7 viewports | `product-success-audit/02_about_desktop_1440.png`, `02_about_mobile_375.png` | PASS |
| 3 | `/login` | `src/pages/public/LoginPage.jsx` | Public / Guest | 0 across 7 viewports | `product-success-audit/03_login_desktop_1440.png`, `03_login_mobile_375.png` | PASS |
| 4 | `/signup` | `src/pages/public/SignupPage.jsx` | Public / Guest | 0 across 7 viewports | `product-success-audit/04_signup_desktop_1440.png`, `04_signup_mobile_375.png` | PASS |
| 5 | `/apply-seller` | `src/pages/public/SellerApplicationPage.jsx` | Public / Guest | 0 across 7 viewports | `product-success-audit/05_seller_app_desktop_1440.png`, `05_seller_app_mobile_375.png` | PASS |

### B. Customer Routes (11 Routes)

| # | Route Path | Component File | Auth/Role | Viewport Overflows | High-Res Screenshot Artifact | Status |
|---|---|---|---|---|---|---|
| 6 | `/customer` | `src/pages/customer/CustomerDashboard.jsx` | Customer | 0 across 7 viewports | `product-success-audit/06_cust_dash_desktop_1440.png`, `06_cust_dash_mobile_375.png` | PASS |
| 7 | `/customer/products` | `src/pages/customer/CustomerProductsPage.jsx` | Customer | 0 across 7 viewports | `product-success-audit/07_cust_prod_desktop_1440.png`, `07_cust_prod_mobile_375.png` | PASS |
| 8 | `/customer/products/:id` | `src/pages/customer/CustomerProductDetails.jsx` | Customer | 0 across 7 viewports | `product-success-audit/08_cust_pdet_desktop_1440.png`, `08_cust_pdet_mobile_375.png` | PASS |
| 9 | `/customer/compare` | `src/pages/customer/CustomerComparePage.jsx` | Customer | 0 across 7 viewports | `product-success-audit/09_cust_comp_desktop_1440.png`, `09_cust_comp_mobile_375.png` | PASS |
| 10 | `/customer/sellers` | `src/pages/customer/CustomerSellersPage.jsx` | Customer | 0 across 7 viewports | `product-success-audit/10_cust_sellers_desktop_1440.png`, `10_cust_sellers_mobile_375.png` | PASS |
| 11 | `/customer/seller/:id` | `src/pages/customer/CustomerSellerProfile.jsx` | Customer | 0 across 7 viewports | `product-success-audit/11_cust_sprofile_desktop_1440.png`, `11_cust_sprofile_mobile_375.png` | PASS |
| 12 | `/customer/wishlist` | `src/pages/customer/CustomerWishlistPage.jsx` | Customer | 0 across 7 viewports | `product-success-audit/12_cust_wish_desktop_1440.png`, `12_cust_wish_mobile_375.png` | PASS |
| 13 | `/customer/cart` | `src/pages/customer/CustomerCartPage.jsx` | Customer | 0 across 7 viewports | `product-success-audit/13_cust_cart_desktop_1440.png`, `13_cust_cart_mobile_375.png` | PASS |
| 14 | `/customer/checkout` | `src/pages/customer/CustomerCheckoutPage.jsx` | Customer | 0 across 7 viewports | `product-success-audit/14_cust_check_desktop_1440.png`, `14_cust_check_mobile_375.png` | PASS |
| 15 | `/customer/orders` | `src/pages/customer/CustomerOrdersPage.jsx` | Customer | 0 across 7 viewports | `product-success-audit/15_cust_orders_desktop_1440.png`, `15_cust_orders_mobile_375.png` | PASS |
| 16 | `/customer/profile` | `src/pages/customer/CustomerProfilePage.jsx` | Customer | 0 across 7 viewports | `product-success-audit/16_cust_prof_desktop_1440.png`, `16_cust_prof_mobile_375.png` | PASS |

### C. Seller Routes (8 Routes)

| # | Route Path | Component File | Auth/Role | Viewport Overflows | High-Res Screenshot Artifact | Status |
|---|---|---|---|---|---|---|
| 17 | `/seller` | `src/pages/seller/SellerDashboard.jsx` | Approved Seller | 0 across 7 viewports | `product-success-audit/17_sel_dash_desktop_1440.png`, `17_sel_dash_mobile_375.png` | PASS |
| 18 | `/seller/products` | `src/pages/seller/SellerProductsPage.jsx` | Approved Seller | 0 across 7 viewports | `product-success-audit/18_sel_prod_desktop_1440.png`, `18_sel_prod_mobile_375.png` | PASS |
| 19 | `/seller/orders` | `src/pages/seller/SellerOrdersPage.jsx` | Approved Seller | 0 across 7 viewports | `product-success-audit/19_sel_ord_desktop_1440.png`, `19_sel_ord_mobile_375.png` | PASS |
| 20 | `/seller/reviews` | `src/pages/seller/SellerReviewsPage.jsx` | Approved Seller | 0 across 7 viewports | `product-success-audit/20_sel_rev_desktop_1440.png`, `20_sel_rev_mobile_375.png` | PASS |
| 21 | `/seller/premium` | `src/pages/seller/SellerPremiumPage.jsx` | Approved Seller | 0 across 7 viewports | `product-success-audit/21_sel_prem_desktop_1440.png`, `21_sel_prem_mobile_375.png` | PASS |
| 22 | `/seller/profile` | `src/pages/seller/SellerProfilePage.jsx` | Approved Seller | 0 across 7 viewports | `product-success-audit/22_sel_prof_desktop_1440.png`, `22_sel_prof_mobile_375.png` | PASS |
| 23 | `/seller/pending` | `src/pages/seller/SellerPendingPage.jsx` | Pending Seller | 0 across 7 viewports | `product-success-audit/23_sel_pend_desktop_1440.png`, `23_sel_pend_mobile_375.png` | PASS |
| 24 | `/seller/rejected` | `src/pages/seller/SellerRejectedPage.jsx` | Rejected Seller | 0 across 7 viewports | `product-success-audit/24_sel_rej_desktop_1440.png`, `24_sel_rej_mobile_375.png` | PASS |

### D. Admin Routes (7 Routes)

| # | Route Path | Component File | Auth/Role | Viewport Overflows | High-Res Screenshot Artifact | Status |
|---|---|---|---|---|---|---|
| 25 | `/admin` | `src/pages/admin/AdminDashboard.jsx` | Admin | 0 across 7 viewports | `product-success-audit/25_adm_dash_desktop_1440.png`, `25_adm_dash_mobile_375.png` | PASS |
| 26 | `/admin/applications` | `src/pages/admin/AdminApplicationsPage.jsx` | Admin | 0 across 7 viewports | `product-success-audit/26_adm_app_desktop_1440.png`, `26_adm_app_mobile_375.png` | PASS |
| 27 | `/admin/products` | `src/pages/admin/AdminProductsPage.jsx` | Admin | 0 across 7 viewports | `product-success-audit/27_adm_prod_desktop_1440.png`, `27_adm_prod_mobile_375.png` | PASS |
| 28 | `/admin/customers` | `src/pages/admin/AdminCustomersPage.jsx` | Admin | 0 across 7 viewports | `product-success-audit/28_adm_cust_desktop_1440.png`, `28_adm_cust_mobile_375.png` | PASS |
| 29 | `/admin/reports` | `src/pages/admin/AdminReportsPage.jsx` | Admin | 0 across 7 viewports | `product-success-audit/29_adm_rep_desktop_1440.png`, `29_adm_rep_mobile_375.png` | PASS |
| 30 | `/admin/promotions` | `src/pages/admin/AdminPromotionsPage.jsx` | Admin | 0 across 7 viewports | `product-success-audit/30_adm_promo_desktop_1440.png`, `30_adm_promo_mobile_375.png` | PASS |
| 31 | `/admin/audit` | `src/pages/admin/AdminAuditPage.jsx` | Admin | 0 across 7 viewports | `product-success-audit/31_adm_aud_desktop_1440.png`, `31_adm_aud_mobile_375.png` | PASS |

---

## 3. Aggregate Quantitative Results

- **Total Routes Tested:** 31
- **Total Viewport Renderings:** 217 (31 x 7)
- **Horizontal Overflow Defects:** 0
- **Console Errors / Runtime Crashes:** 0
- **Automated High-Resolution Screenshots Captured:** 62
- **Audit Findings Artifact Saved:** `test-artifacts/product-success-audit/audit_findings.json`
