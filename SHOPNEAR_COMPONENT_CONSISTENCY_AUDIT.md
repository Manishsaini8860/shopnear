# ShopNear Component Consistency Audit

A cross-portal architectural and visual consistency audit comparing repeated UI components across Public, Customer, Seller, and Admin interfaces.

---

## 1. Headers & Top Navigation

| Dimension | Public Header | Customer Header | Seller Top Bar | Admin Top Bar | Assessment |
|---|---|---|---|---|---|
| **Class Name** | `.public-header` | `.customer-header` | `.seller-top-bar` | `.admin-top-bar` | Inconsistent naming across all 4 layouts. |
| **Height** | `68px` | `68px` | `64px` | `64px` | 4px height difference between public/customer and portal headers. |
| **Background** | White (`#ffffff`) with subtle bottom border | White (`#ffffff`) with subtle bottom border | White (`#ffffff`) with border | Dark Navy (`#0f172a`) | Intentional for portal hierarchy, but visual heights should match. |
| **Logo Size** | 22px icon, `1.25rem` text | 18px icon, `1.15rem` text | 18px icon, `1.15rem` text | 18px icon, `1.15rem` text | Public logo is slightly larger than authenticated portal logos. |
| **User Sign Out Button** | N/A (Sign In link) | `.btn.btn-outline-danger.btn-xs` (`padding: 4px 8px`, `font-size: 0.75rem`) | `.btn.btn-outline-danger` (`padding: 8px 16px`, `font-size: 0.88rem`) | `.btn.btn-outline-danger` (`padding: 8px 16px`, `font-size: 0.88rem`) | **Inconsistency**: Customer header uses a micro button (`btn-xs`), while Seller and Admin headers use standard medium buttons. |
| **Navigation Breakpoint** | `@media (max-width: 768px)` | `@media (max-width: 768px)` | N/A (sidebar) | N/A (sidebar) | **Defect (`DEF-01`)**: Customer header overflows on 1024px tablet landscape because desktop links do not collapse until <= 768px. |

---

## 2. Sidebars (Seller vs Admin)

| Dimension | Seller Portal Sidebar | Admin Portal Sidebar | Assessment |
|---|---|---|---|
| **Class Name** | `.seller-sidebar` | `.admin-sidebar` | Standardized naming. |
| **Width** | `240px` | `240px` | Perfectly consistent. |
| **Theme / Background** | Light Gray / Crisp White (`#ffffff` / `#f8fafc`) | Deep Dark Navy (`#0f172a`) | Intentional semantic distinction (governance vs business operations). |
| **Active Nav Link Style** | Light blue pill (`#eff6ff`), blue text (`#2563eb`), border-left accent | Solid Royal Blue pill (`background: #2563eb; color: #ffffff`) | Distinct, but both feel professional in their respective light/dark themes. |
| **Nav Item Height & Padding** | `42px` height, `10px 16px` padding | `42px` height, `10px 16px` padding | Consistent vertical rhythm. |
| **Bottom Utility Card** | "TRUST & SAFETY" card with gray background | "Admin Privilege Level 1" muted text | Consistent position. |

---

## 3. Buttons & Action Controls

| Button Type | Class Convention A (`.btn`) | Class Convention B (`.portal-btn`) | Usage Portals | Discrepancy / Root Cause |
|---|---|---|---|---|
| **Primary CTA** | `.btn.btn-primary` (`height: 40px`, `padding: 8px 18px`, `border-radius: 8px`) | `.portal-btn.portal-btn-primary` (`height: 36px`, `padding: 6px 14px`, `border-radius: 6px`) | `.btn` used in Public, Customer, Seller.<br>`.portal-btn` used in Admin. | **Duplication**: Two parallel CSS button naming systems exist. Admin buttons have 4px less height and 2px less border-radius. |
| **Secondary Action** | `.btn.btn-outline` (`border: 1px solid var(--border)`) | `.portal-btn.portal-btn-secondary` (`background: #f1f5f9; color: #334155`) | Public/Customer vs Admin | Visual appearance differs: `.btn-outline` is hollow with a border; `.portal-btn-secondary` has a solid light-slate background. |
| **Danger / Reject** | `.btn.btn-danger` | `.portal-btn.portal-btn-danger` | Public/Customer/Seller vs Admin | Functionally identical, but separate CSS definitions. |
| **Small / Compact** | `.btn-sm` (`height: 32px`, `padding: 4px 10px`) | `.portal-btn-sm` (`height: 30px`, `padding: 4px 8px`) | Customer vs Admin tables | 2px height variance between portal table buttons. |
| **Icon Buttons** | `.btn-icon` (`36×36px`) | `.btn-icon-sm` (`30×30px`) | Catalog wishlist vs Compare | Good consistency within customer portal. |

---

## 4. Cards & Container Rhythm

| Card Component | Portal | Internal Padding | Border Radius | Shadow | Flex Growth / Baseline Pinning |
|---|---|---|---|---|---|
| **Customer Product Card** | Customer (`/customer/products`) | `16px` | `16px` | `var(--shadow-sm)` | **Inconsistent (`DEF-09`)**: Card title lacks min-height; buttons unpinned vertically. |
| **Store Directory Card** | Customer (`/customer/sellers`) | `24px` | `20px` | `var(--shadow-sm)` | **Consistent**: All 3 store cards have equal height and pinned Call/WhatsApp buttons. |
| **Executive KPI Card** | Admin & Seller | `20px` | `16px` | `var(--shadow-sm)` | **Consistent**: Clean icon badge and bold numeric value across both portals. |
| **Signup Choice Card** | Public (`/signup`) | `28px` | `20px` | `var(--shadow-md)` | **Inconsistent (`DEF-10`)**: 18px button baseline delta between Shopper and Seller. |
| **Promotion Tier Card** | Seller & Admin | `28px` | `20px` | `var(--shadow-sm)` | **Inconsistent (`DEF-11`)**: ~35px button baseline delta between Spotlight and Power tiers. |
| **Store Profile Hero Banner** | Customer (`/customer/sellers/:id`) | `36px` | `20px` | `var(--shadow-md)` | **Severe Defect (`DEF-04`)**: Dark gray text over deep blue gradient background. |

---

## 5. Data Tables

| Table Usage | Route | CSS Class | Column Sizing Model | Cell Padding | Mobile Adaptability |
|---|---|---|---|---|---|
| **Comparison Matrix** | `/customer/compare` | `.comparison-matrix-table` | `table-layout: fixed; width: 100%` (24% attribute, 38% products) | `14px 16px` | Horizontal scroll wrapper with sticky left column. |
| **Seller Products** | `/seller/products` | `.portal-data-table` | `table-layout: auto` | `14px 16px` | **Defect (`DEF-06`)**: Cuts off at column 2 on mobile; Delete button clipped on 1280px (`DEF-13`). |
| **Admin Applications** | `/admin/applications` | `.portal-table` | `table-layout: auto` | `16px 20px` | **Defect (`DEF-05`)**: 7th column clipped on 1280px (`ACTI`); cuts off on mobile (`DEF-06`). |
| **Admin Sellers** | `/admin/sellers` | `.portal-table` | `table-layout: auto` | `16px 20px` | **Defect (`DEF-05`)**: Actions column clipped on 1280px; cuts off on mobile (`DEF-06`). |
| **Admin Customers** | `/admin/customers` | `.portal-table` | `table-layout: auto` | `16px 20px` | Fits on 1280px; cuts off on mobile without scroll cue. |
| **Admin Audit Logs** | `/admin/audit` | `.portal-table` | `table-layout: auto` | `16px 20px` | Fits on 1280px; cuts off on mobile without scroll cue. |

---

## 6. Modals (Admin KYC vs Seller Add Product)

| Dimension | Admin KYC Verification Modal | Seller Add Product Modal | Assessment |
|---|---|---|---|
| **Backdrop Class** | `.modal-overlay` | `.modal-backdrop` | **Inconsistent**: Two different class names for the dark overlay. |
| **Window Class** | `.modal-container` | `.modal-window` | **Inconsistent**: Two different class names for the modal card. |
| **Close Button Class** | `.close-btn` | `.modal-close-btn` | **Inconsistent**: Two different class names for the top-right `✕` button. |
| **Max Width** | `650px` | `600px` | 50px difference (reasonable for content). |
| **Mobile Responsiveness** | **Severely Defective (`DEF-02`)**: 2-column info grid clips text; title collides with close button; actions clipped on left. | **Severely Defective (`DEF-03`)**: Modal height exceeds 812px; submit button and checkbox cut off below screen. | **Both modal implementations fail on mobile devices.** They lack unified mobile responsive rules (`max-height: 90vh; overflow-y: auto`). |

---

## 7. Status Badges & Trust Indicators

| Indicator | Implementation A | Implementation B | Consistency Status |
|---|---|---|---|
| **Verified Merchant** | `.badge.badge-success` (`✓ Verified Local Merchant`, green) | `.status-badge.status-approved` (`APPROVED`, emerald) | Two parallel CSS classes with slightly different green tints (`#15803d` vs `#059669`). |
| **Pending Verification** | `.badge.badge-warning` (`⭐ Featured Store`, amber) | `.status-badge.status-pending` (`PENDING`, yellow-amber) | Semantic distinction is acceptable (promotion vs KYC state), but CSS token values vary. |
| **Rejected Merchant** | `.status-badge.status-rejected` (`REJECTED`, red) | `.badge.badge-danger` | Two separate class definitions. |
| **Cash on Delivery Pill** | `.badge.badge-cod` (`💵 Cash on Delivery`) | `.cod-tag` | Standardized in customer views; clear icon. |

---

## 8. Form Inputs & Controls

| Element | Public & Customer Forms | Seller Product Form | Admin Filter Inputs | Assessment |
|---|---|---|---|---|
| **Text Inputs** | `height: 42px`, `border: 1px solid var(--border)`, `border-radius: 8px` | `height: 42px`, `border-radius: 8px` | `height: 40px`, `border-radius: 8px` | 2px height variance between customer inputs and admin filter inputs. |
| **Select Dropdowns** | `height: 42px`, `border-radius: 8px` | `height: 42px`, `border-radius: 8px` | `height: 40px`, `border-radius: 8px` | Consistent with text inputs. |
| **Focus Rings** | `outline: 2px solid var(--primary); outline-offset: 1px;` | Same | Same | **High Consistency**: Blue focus ring is unified across all forms. |
| **Form Labels** | `font-size: 0.88rem; font-weight: 600; color: var(--ink);` | Same | Same | **High Consistency**: Labels follow identical typography. |

---

## 9. Empty States

| Feature | Empty State Class | Icon Container | Heading & Copy | CTA Button | Assessment |
|---|---|---|---|---|---|
| **Customer Cart** | `.empty-cart-container` | `🛒` emoji | "Your shopping bag is empty" | `.btn.btn-primary` ("Explore Nearby Products →") | High quality empty state. |
| **Customer Wishlist** | `.empty-wishlist-box` | `❤️` emoji | "No saved items yet" | `.btn.btn-outline` ("Browse Catalog") | High quality empty state. |
| **Admin Applications** | `.empty-state-box` | `.empty-state-icon` (`📋`) | "No applications in [status]" | None (Informational) | High quality empty state. |
| **Seller Products** | `.empty-state-card` | `.empty-icon` (`📦`) | "No products in your store yet" | `.btn.btn-primary` ("+ Add Product Now") | High quality empty state. |
| **Summary** | 4 different wrapper class names (`.empty-cart-container`, `.empty-wishlist-box`, `.empty-state-box`, `.empty-state-card`), but each is styled with good padding and clear user guidance. |

---

## 10. Consistency Audit Summary & Action Items

1. **Unify Modal Architecture**: Standardize `.modal-backdrop`, `.modal-window`, and `.modal-close-btn` so all modals share `max-height: 90vh; overflow-y: auto;` and responsive mobile single-column layouts.
2. **Standardize Card Growth & Button Pinning**: Ensure every card container uses `display: flex; flex-direction: column; height: 100%` with `margin-top: auto` on actions rows to eliminate button baseline jumping across product catalog, signup, and promotion tiers.
3. **Harmonize Header Navigation Breakpoint**: Raise customer header mobile breakpoint so that user profile avatar and logout button never overflow off-screen on 1024px tablet landscape screens.
4. **Standardize Table Padding & Scroll Wrappers**: Wrap all 7-column data tables in `.portal-table-scroll-wrapper` with compact `12px 14px` padding to prevent clipping on 1280px laptops and mobile phones.

