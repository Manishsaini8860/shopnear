# ShopNear — Complete UI/UX Professional Marketplace Audit & Design System Blueprint

**Document Version:** 1.0.0  
**Date:** September 23, 2026  
**Auditor:** Antigravity AI (Advanced Agentic Commerce Architecture)  
**Target Codebase:** `Manishsaini8860/shopnear`  
**Core Directive:** *"Jo dikhta hai, wo bikta hai"* — Transform ShopNear from a developer prototype into a modern, trustworthy, high-converting hyperlocal marketplace.

---

## 1. Executive Summary

ShopNear has successfully established a rock-solid technical core: robust PostgreSQL schema alignment, verified Supabase RLS policies, role isolation across Customer/Seller/Admin personas, and end-to-end Cash on Delivery (COD) order pipelines.

However, a rigorous visual and UX audit across **71 unique viewports and routes** reveals that the frontend currently presents severe aesthetic, structural, and behavioral design debt:
- **Visual Disconnect:** The public landing page reads like an abstract B2B SaaS brochure with walls of centered text rather than a bustling, vibrant local marketplace. On the critical first fold, **zero products, zero local shop storefronts, zero deals, and zero search bars** are visible.
- **208 Missing CSS Classes:** A project-wide AST scan uncovered 208 JSX `className` usages across 36 component files that have **no matching CSS rules** in `App.css`. Entire features—including the Customer Wishlist cards, Customer Dashboard quick-access cards, Seller Premium subscription plans, and Admin modal dialogs—render as raw, unstyled HTML elements.
- **Severe Mobile Breakages:** 24 distinct mobile viewports suffer from horizontal layout overflow (`scrollWidth > clientWidth`). Offending elements include the comparison matrix table (764px wide on a 375px screen), the seller status header (526px wide), and product gallery wrappers (454px wide).
- **35 Touch-Target Failures:** Primary call-to-action buttons on mobile (such as `Add to Cart` and `Buy Now COD` on product details) collapse to a height of only **24px**, severely failing Google/Apple/WCAG minimum touch target guidelines (44px–48px).
- **Broken Visual Hierarchies & Legibility:** The Customer Shopping Cart displays broken summary labels (`Items Subtotal:₹` with missing values or overlapping spans), footer links smashed together without spacing, and the Private Admin portal features dark-blue text on a near-black (`#090d16`) sidebar, failing WCAG AA contrast standards.

This document delivers an exhaustive, evidence-based diagnostic across all 40+ project routes and establishes an institutional-grade design system and phased execution blueprint.

---

## 2. Current Visual Architecture

### 2.1 Layout Architecture & Shell Fragmentation
The application currently divides pages into four independent layout components:
1. `PublicLayout.jsx`: Used for guest landing, about, auth, and 404. Uses a floating top banner (`AccessBanner`), sticky top header with guest links, and a deep-navy 4-column footer.
2. `CustomerLayout.jsx`: Used for `/customer/*`. Features a top navigation bar with a Noida location badge, icon-prefixed navigation links (`Nearby Products`, `⚖️ Compare Shops`, `🏪 Local Stores`, `📦 My Orders`, `❤️ Saved`), an unstyled shopping bag badge, user initial avatar, and duplicate footer.
3. `SellerLayout.jsx`: Used for `/seller/*`. Employs a light sidebar + top bar layout. The top bar contains merchant name, verification badge, and sign out, but squashes everything into an un-wrapped flex container on mobile.
4. `AdminLayout.jsx`: Used for `/admin/*`. Implements a high-contrast dark theme with a pitch-black sidebar (`#090d16`) and top header, contrasting jarringly with the light card contents in the main outlet.

### 2.2 Stylesheet Organization
- `index.css`: Minimal 11-line global reset setting system font and `#f5f7fb` background.
- `App.css`: Monolithic 3,805-line stylesheet containing a mix of `:root` variables, utility classes, legacy component classes, and partial responsive media queries.
- **Fragmentation:** Because styles were written in waves, class name conventions diverged:
  - Product cards: `.customer-product-card` vs `.catalog-product-card` vs `.product-cards-grid`.
  - Empty states: `.empty-state-card` vs `.empty-state-box`.
  - Buttons: `.btn-primary` vs `.portal-btn-primary` vs `.btn-accent`.
  - Modals: `.modal-backdrop` + `.modal-window` vs `.modal-container`.

---

## 3. Design System Audit (Current vs Expected)

| Token / Element | Current Implementation | Flaws Identified | Recommended Standard |
| :--- | :--- | :--- | :--- |
| **Primary Color** | `#2563eb` (Tailwind Blue 600) | Generic developer default; lacks the energetic, trustworthy personality of Indian local commerce. | Modern Royal Indigo (`#1e40af` / `#2563eb`) with vibrant Amber/Gold merchant accents (`#d97706`). |
| **Accent / Action** | `#059669` (Emerald) / `#d97706` (Amber) | Inconsistently applied; buttons randomly switch between blue, emerald, and amber without functional meaning. | **Clear Action Mapping:**<br>• Primary Action (Buy Now / Add to Cart): Electric Indigo (`#2563eb`)<br>• Quick Order / COD Highlight: Fresh Emerald (`#059669`)<br>• Compare / Explore: Crisp Navy Outline |
| **Neutral Palette** | `#090d16` (Ink), `#0f172a`, `#334155`, `#64748b` | The dark sidebar in Admin uses `#090d16` with text `#1e40af` (dark blue on black), causing complete illegibility. | 9-step Slate Neutral Palette (`#0f172a` to `#f8fafc`) with guaranteed 4.5:1 minimum contrast. |
| **Typography** | `Plus Jakarta Sans` | Applied generally, but headings and body text suffer from erratic scale jumps (e.g. 10.88px badges, unstyled 16px table headers). | Strict 8-level Type Scale with defined line-heights and font weights (600/700 for headings, 500 for UI, 400 for prose). |
| **Elevation & Shadows**| 6 levels in `:root` (`--shadow-xs` to `--shadow-xl`) | Rarely utilized consistently; elements look either completely flat or feature harsh borders (`1px solid #e2e8f0`). | Subtle layered elevation (`0 1px 3px rgba(0,0,0,0.05), 0 10px 15px -3px rgba(0,0,0,0.04)`). |
| **Border Radii** | Mix of `4px`, `8px`, `12px`, `16px`, `9999px` | Visual discordance: pills next to sharp square inputs and rounded cards. | **Unified Scale:**<br>• Chips & Badges: `9999px`<br>• Buttons & Inputs: `10px`<br>• Cards & Containers: `16px`<br>• Modals & Sheets: `20px` |
| **Spacing Scale** | Ad-hoc margins and inline padding styles | Inline styles (`style={{ padding: '60px 20px' }}`) override CSS classes. | 4px-based spacing scale (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64px`). |

---

## 4. Page-by-Page Visual & UX Audit

### 4.1 Public Landing Page (`/`)
* **Evidence:** `01_public_landing_desktop.png`, `01_public_landing_mobile.png`, `01_landing_desktop_full.png`
* **Current Experience:** Centered headline *"Compare Nearby Shops. Buy With Confidence."* followed by 3 paragraphs of explanatory text, two action buttons, and abstract feature cards.
* **Flaws:**
  - **Zero Visual Commerce:** A customer visiting a local marketplace expects to see what products and stores are available right now (e.g. fresh groceries, emergency lighting, mobile chargers, nearby electronics). Instead, they are greeted by generic marketing copy.
  - **Missing Search & Location Input:** No search bar in the hero section. A customer cannot type "LED Bulb" or pick their sector/pin code from the hero.
  - **Mobile Table Overflow:** The comparison preview table `.showcase-matrix-table` has a fixed width of 764px, blowing out the mobile layout to 381px+ with horizontal scroll bars.
  - **Banner Distraction:** The yellow `Pending Manual Supabase Setup` banner occupies top prominence.

### 4.2 About Page (`/about`)
* **Evidence:** `02_public_about_desktop.png`, `02_public_about_mobile.png`
* **Flaws:**
  - Uses unstyled `.section` and `.landing-pill` classes.
  - Long text blocks with minimal visual breathing room or authentic store imagery.
  - Footer overflows slightly on mobile (380px on 375px screen).

### 4.3 Auth Experience (`/login`, `/signup`, `/seller/apply`)
* **Evidence:** `03_public_login_desktop.png`, `04_public_signup_choice_desktop.png`, `05_public_customer_signup_desktop.png`, `06_public_seller_apply_desktop.png`
* **Flaws:**
  - **Login:** The password toggle button renders raw emoji text (`👁️` / `🙈`), which varies in size across operating systems and shifts input baseline alignment.
  - **Missing CSS:** Missing `.brand-logo-icon`, `.brand-text`, `.brand-text-accent`, `.alert`, `.alert-error` classes.
  - **Seller Application Form:** The form has no step progress bar. Asking a merchant for shop name, category, trade license, storefront photo, and bank details on a single long scrolling card causes high abandonment.

### 4.4 Seller Pending & Status Pages (`/seller/pending`, `/seller/application-status`)
* **Evidence:** `15_seller_pending.png`, `16_seller_rejected.png`, `27_seller_pending_desktop.png`, `28_seller_rejected_desktop.png`
* **Current Experience:** Displays verification milestones and admin review feedback.
* **Flaws:**
  - Milestone icons (hourglass, checkmark) use raw emoji characters inside un-centered circles.
  - On the rejection page, the resubmission textarea lacks character counters, file upload dropzone styling, and helper guidance.

### 4.5 Customer Dashboard (`/customer`)
* **Evidence:** `08_customer_dashboard_desktop.png`, `08_customer_dashboard_mobile.png`
* **Flaws:**
  - **Severe Missing Styles:** `.customer-welcome-hero`, `.quick-access-grid`, `.quick-card`, `.quick-card-icon`, and `.dashboard-section` have **zero CSS rules** in `App.css`.
  - The 4 quick navigation links (`Nearby Products`, `Compare Shops`, `Local Stores`, `My Orders`) render as raw vertical text with un-centered emojis floating above them.
  - Typographical glitch: "Welcome back , Priya" (space before comma).
  - Empty image skeletons under "Featured Local Products".

### 4.6 Customer Catalog & Product Cards (`/customer/products`)
* **Evidence:** `04_customer_catalog.png`, `09_customer_products_desktop.png`, `09_customer_products_mobile.png`
* **Current Experience:** Product grid with search bar and category dropdown.
* **Flaws:**
  - **Product Card Action Row:** Card footer contains `Add to Cart 🛒` (primary blue), an icon-only `⚖️` outline button, and a ghost `Details` button. The `⚖️` button has no text label, leaving users confused about its purpose.
  - **Missing Wishlist Button:** No heart icon on product cards to quickly save items to the customer wishlist.
  - **No Discount Badge:** Struck-through MRP (`₹349`) is shown next to selling price (`₹280`), but the actual percentage discount (`20% OFF`) is not calculated or highlighted in an eye-catching badge.
  - **Filter Limitations:** No price range slider, no distance filter (e.g. `< 2 km`, `< 5 km`), no "In-Stock Only" toggle, and no sort dropdown (Price: Low to High, Distance: Nearest First, Rating: Highest).

### 4.7 Customer Product Details (`/customer/products/:id`)
* **Evidence:** `10_customer_product_detail_desktop.png`, `10_customer_product_detail_mobile.png`, `11_product_details_fixed.png`
* **Flaws:**
  - **Missing CSS:** `.btn-accent`, `.breadcrumb-bar`, `.details-secondary-actions` have no CSS.
  - **Mobile Touch Target Collapse:** The primary CTA buttons (`Add to Cart` and `Buy Now COD`) collapse to a height of **24px** on mobile screens, making them nearly impossible to tap accurately.
  - **Mobile Overflow:** Product image gallery container `.details-gallery-card` has a fixed width of 438px, exceeding the 375px mobile screen width by 63px.
  - **Store Trust Representation:** The merchant information section is a small footnote ("Sold by Suresh Sharma — 📍 Sector 18") rather than a rich merchant trust card showing store timings, verified trade license badge, and walk-in directions.

### 4.8 Product Comparison Matrix (`/customer/compare`)
* **Evidence:** `05_product_comparison_matrix.png`, `11_customer_compare_desktop.png`, `24_mobile_compare.png`
* **Current Experience:** Side-by-side comparison table of selected products.
* **Flaws:**
  - **Mobile Viewport Disaster:** On mobile (375px), the table overflows horizontally by more than 300px. The category dropdown shrinks to a tiny 28px box that clips its own text.
  - **Chip Selection Wall:** Product selection chips stack vertically on mobile into a massive list, pushing the actual comparison matrix below the fold.
  - **Action Row Placement:** In the comparison columns, buttons (`Order COD`, `Visit Shop`) are positioned at the bottom of a tall table where users must scroll horizontally and vertically to compare.

### 4.9 Customer Shopping Cart (`/customer/cart`)
* **Evidence:** `06_customer_cart.png`, `14_customer_cart_desktop.png`, `14_customer_cart_mobile.png`
* **Flaws:**
  - **Broken Order Summary Formatting:** `Items Subtotal:₹` and `Total Amount:₹` have zero spacing between the label, rupee sign, and amount. In some renders, the amount text is pushed off or unaligned.
  - **Unstyled Quantity Stepper:** `[-] [1] [+]` is rendered using basic browser default buttons with no padding, rounded corners, or tactile feedback.
  - **Footer Collision:** Smashed footer links (`Browse ProductsCompare SellersTrack Orders`) with missing spacing.
  - **Missing Delivery Estimate:** No clear indicator of estimated local delivery time (e.g. "Delivered within 45 mins by Sharma Electronics").

### 4.10 Customer Checkout Flow (`/customer/checkout`)
* **Evidence:** `07_customer_checkout.png`, `15_customer_checkout_desktop.png`, `15_customer_checkout_mobile.png`
* **Flaws:**
  - **Vast Empty Space:** Form inputs stretch across 100% of a giant full-width card with vast empty whitespace on desktop.
  - **No Sticky Order Summary:** The order summary is positioned at the very bottom of the page rather than in a sticky right-hand rail. Shoppers cannot verify what they are purchasing while typing their address.
  - **Missing CSS:** Missing `.payment-option-card`, `.checkout-items-preview`, `.checkout-mini-row`.
  - **Single Delivery Method:** Only Cash on Delivery is displayed, but it lacks clear instructions ("Keep exact cash ready or pay via UPI QR to delivery executive").

### 4.11 Customer Orders & Receipts (`/customer/orders`, `/customer/orders/:id`)
* **Evidence:** `09_customer_orders.png`, `16_customer_orders_desktop.png`, `17_customer_order_detail_desktop.png`, `24_order_details_active.png`
* **Flaws:**
  - Order status badge is a faint yellow pill with weak contrast.
  - Missing CSS for `.order-timeline-card`, `.timeline-steps-row`, `.step-circle`, `.step-label`, `.receipt-items-list`, `.receipt-item-row`.
  - The digital receipt lacks a printable invoice format and merchant contact link for quick support.

### 4.12 Customer Wishlist (`/customer/wishlist`)
* **Evidence:** `10_customer_wishlist.png`, `18_customer_wishlist_desktop.png`, `18_customer_wishlist_mobile.png`
* **Flaws:**
  - **Complete Styling Absence:** 16 separate CSS classes (`.product-cards-grid`, `.catalog-product-card`, `.product-card-media`, `.product-card-img`, `.product-card-body`, `.product-price-box`, etc.) are completely missing from `App.css`. The wishlist renders as an unstyled raw bulleted structure.

### 4.13 Customer Profile & Address Book (`/customer/profile`)
* **Evidence:** `11_customer_profile.png`, `19_customer_profile_desktop.png`
* **Flaws:**
  - Form fields lack `<label for="...">` associations, failing accessibility standards.
  - Missing CSS: `.portal-grid-two-column`, `.portal-card`, `.portal-input`, `.portal-sidebar-cards`.

### 4.14 Seller Portal (`/seller/*`)
* **Evidence:** `11_seller_dashboard.png`, `12_seller_products.png`, `14_seller_premium.png`, `20_seller_dashboard_mobile.png`
* **Flaws:**
  - **Mobile Header Blowout:** `.seller-status-header-info` stretches to 525px on a 375px mobile screen, breaking every seller page on mobile devices.
  - **Premium Plans Page:** Classes `.plans-grid`, `.plan-header`, `.plan-pricing`, `.plan-features-list` are completely missing. The pricing tiers render as plain text lists with 100% wide disabled buttons.
  - **Product Table:** Table lacks pagination, bulk actions, image thumbnail hover preview, and category quick-filter.
  - **Reviews Page:** Customer reviews render as basic text blocks without star rating distributions or sentiment breakdowns.

### 4.15 Admin Portal (`/admin/*`)
* **Evidence:** `17_admin_dashboard.png`, `29_admin_dashboard_desktop.png`, `30_admin_applications_desktop.png`, `36_admin_audit_desktop.png`
* **Flaws:**
  - **Severe Contrast Violation:** The sidebar background `#090d16` combined with dark-blue text creates an unreadable navigation interface.
  - **Modal Dialogs:** Modals for reviewing seller documents lack standard modal backdrop and centered dialog styling (`.modal-container`, `.modal-body` are missing from CSS).
  - **Unlabeled Inputs:** All admin search inputs across Products, Sellers, Customers, and Audit logs lack accessible `<label>` or `aria-label` attributes.

---

## 5. Customer Journey UX Audit

The core promise of ShopNear is:
$$\text{Local Discovery} \longrightarrow \text{Side-by-Side Comparison} \longrightarrow \text{Merchant Verification} \longrightarrow \text{Instant COD Checkout} \longrightarrow \text{Local Fulfillment}$$

### Friction Analysis

```mermaid
flowchart LR
    A["Landing Page\n(No Products/Search)"] -->|High Drop-off| B["Browse Catalog\n(Basic Dropdown Filter)"]
    B -->|Confusing ⚖️ Icon| C["Compare Matrix\n(Mobile Overflows)"]
    C -->|Weak Trust Signals| D["Product Details\n(24px Touch Buttons)"]
    D -->|Add to Cart| E["Shopping Cart\n(Broken Subtotal Format)"]
    E -->|Proceed| F["Checkout\n(Full-Width Unstructured Form)"]
    F -->|Submit| G["Order Placed\n(Unstyled Receipt Timeline)"]
```

1. **Discovery:** When a user arrives at the site, they are not presented with product cards or a location selector. They must click a generic "Explore Nearby Products" button to see anything.
2. **Comparison:** The compare icon on product cards is a lone `⚖️` with no explanatory text. Users do not know if clicking it adds the product to a comparison tray or navigates them away.
3. **Trust & Verification:** The green `✓ Verified` badge is currently a small static pill. It does not provide an interactive tooltip explaining *what* was verified (e.g., "Physical Storefront Inspected • Municipal Trade License Active").
4. **Checkout:** Shoppers cannot save multiple delivery addresses or select convenient delivery time slots (e.g. "Deliver within 1 hour" vs "Deliver this evening").

---

## 6. Trust & Professionalism Audit

In local commerce, **trust is the entire business model**. If a customer doubts whether the shop actually exists or if the price is genuine, they will simply use Amazon or walk to the market themselves.

### Trust Signal Deficiencies & Solutions

| Trust Signal | Current UI Representation | Professional Marketplace Standard |
| :--- | :--- | :--- |
| **Physical Storefront** | Text string: `"Physical Storefront: Shop 14..."` | **Verified Storefront Card:** Actual photo of storefront entrance, Google Maps walk-in button, distance in meters/minutes, and store operating hours (e.g. `🟢 Open Now • Closes 9:30 PM`). |
| **Merchant Verification**| Faint green badge: `✓ Verified` | **Official Verification Seal:** `🛡️ KYC Verified Local Merchant` with an inspectable verification popover stating verification date and license audit status. |
| **Price Transparency** | Simple strikethrough price | **Zero Online Markup Guarantee:** `"Store-Counter Price Guarantee — Pay the exact same price as the physical shop counter."` |
| **Cash on Delivery** | Radio button with 💵 emoji | **COD Inspection Shield:** `"Open Box Delivery — Inspect your items before paying cash or UPI to the merchant."` |
| **Authentic Warranty** | Plain description text | **Local Over-The-Counter Warranty Badge:** `"Direct Over-the-Counter Replacement Warranty at Sector 18 Store."` |

---

## 7. Responsive & Mobile Audit

Testing across mobile viewports (375x812 iPhone / 360x800 Android) revealed that ShopNear is currently **desktop software squeezed into a mobile frame**.

### Critical Breakpoints & Failures
1. **375px Viewport (Mobile):**
   - **Horizontal Scrollbars:** Body width expands to 381px–526px due to fixed table headers and un-wrapped flex items.
   - **Header Collision:** The seller header places merchant name, verification badge, and sign out button inline, exceeding screen width by 151px.
   - **Top Access Banner:** The text wraps into 9 tight vertical lines, pushing the actual header down by over 140px.
2. **768px Viewport (Tablet):**
   - Product catalog grid drops from 4 columns to 1 column rather than an optimal 2-column or 3-column layout.
   - Sidebar in Seller and Admin portals collapses but leaves an awkward margin gap.

---

## 8. Accessibility Audit (WCAG 2.1 AA)

1. **Color Contrast Failures:**
   - Admin Sidebar navigation links: `#1e3a8a` on `#090d16` (Contrast ratio **1.8:1** — WCAG requires 4.5:1).
   - Amber warning badges: `#d97706` on white (Contrast ratio **3.1:1** — fails standard).
   - Faint category tags: `#94a3b8` on `#ffffff` (Contrast ratio **2.9:1** — fails standard).
2. **Missing Accessible Labels (`aria-label` / `<label>`):**
   - 14 input fields identified with no associated labels (including search inputs on catalog, sellers, and admin moderation).
   - Password toggle buttons have raw emojis with inconsistent screen reader announcements.
3. **Keyboard Focus States:**
   - Default browser focus rings (`outline: none`) are stripped in several places without replacement with high-visibility custom focus rings.
4. **Touch Target Dimensions:**
   - Quantity adjustment buttons in cart: 20px x 20px (Minimum standard is 44px x 44px).
   - Product detail action buttons on mobile: 24px height (Minimum standard is 48px).

---

## 9. Comprehensive Design Debt Inventory

### 9.1 Priority P0 (Severe Blockers / Critical Usability Breakers)

| # | Page / Component | Current Problem | Why It Is a Problem | Recommended Solution |
| :--- | :--- | :--- | :--- | :--- |
| **P0-1** | `CustomerWishlistPage.jsx` | 16 missing CSS classes; product cards render as completely unstyled raw HTML. | Completely destroys user trust; looks like a crashed website. | Re-use unified `.catalog-product-card` component styles with full card styling, image, price, and actions. |
| **P0-2** | `SellerPremiumPage.jsx` | All plan cards (`.plans-grid`, `.plan-header`, `.plan-pricing`) have zero CSS rules; renders as raw text list. | Merchants cannot visually parse plan pricing or features; impossible to monetize. | Build modern 3-tier subscription pricing cards with feature checklists, popular badge, and clear CTAs. |
| **P0-3** | `CustomerCartPage.jsx` | Order summary renders broken labels (`Items Subtotal:₹`, `Total Amount:₹`) with no space or missing values; footer links smashed. | High-friction checkout blocker; users cannot verify their purchase total. | Fix flexbox layout for `.summary-line`, add proper spacing and typography hierarchy, fix footer link spacing. |
| **P0-4** | `SellerLayout.jsx` | Header flex items do not wrap on mobile; width expands to 526px on 375px screens. | Causes entire seller portal to have massive horizontal scroll on smartphones. | Add `flex-wrap: wrap` and mobile responsive media queries to `.seller-header-inner` and `.seller-status-header-info`. |
| **P0-5** | `CustomerProductDetails.jsx` | Primary purchase buttons (`Add to Cart`, `Buy Now COD`) collapse to 24px height on mobile; gallery overflows to 454px. | Shoppers cannot tap buttons reliably on touchscreens; layout clips off screen. | Set `min-height: 48px` on mobile CTAs, make gallery `max-width: 100%`, use responsive sticky bottom buy bar. |
| **P0-6** | `CustomerDashboard.jsx` | Quick access cards (`.quick-access-grid`, `.quick-card`) have no CSS rules; render as raw text with floating emojis. | First screen customer sees after login looks unfinished and broken. | Create modern 4-column quick-action cards with icon containers, hover elevation, and badge counts. |
| **P0-7** | `AdminLayout.jsx` | Dark sidebar uses `#090d16` background with dark blue `#1e3a8a` text. | Contrast ratio < 2:1; text is completely illegible to administrators. | Switch sidebar text to high-contrast slate `#e2e8f0` with active state in `#ffffff` and blue pill background. |

### 9.2 Priority P1 (Noticeable Quality & Consistency Problems)

| # | Page / Component | Current Problem | Why It Is a Problem | Recommended Solution |
| :--- | :--- | :--- | :--- | :--- |
| **P1-1** | `LandingPage.jsx` | First fold has no products, no categories, and no search bar; pure SaaS marketing text. | "Jo dikhta hai, wo bikta hai" violation; users bounce without knowing what is for sale. | Redesign Hero with integrated location search bar, popular category icon row, and trending local products carousel. |
| **P1-2** | `CustomerProductsPage.jsx` | Product cards lack discount percentage badge, lack wishlist heart button, and use cryptic `⚖️` compare icon. | Misses classic ecommerce psychological triggers (savings %); users don't know what `⚖️` does. | Add `% OFF` badge in emerald, add floating heart button on image, change compare to clear icon+label or selection pill. |
| **P1-3** | `CustomerComparePage.jsx` | Comparison table is not mobile-responsive; chips stack vertically taking 600px height; dropdown clips. | Feature is unusable on mobile phones, which represent >70% of local commerce traffic. | Convert table to swipeable horizontal cards on mobile; use compact sticky product header. |
| **P1-4** | `CustomerCheckoutPage.jsx` | Form inputs stretch across 100% of a giant full-width container; order summary is hidden at bottom. | Form fatigue; user cannot review items while entering delivery details. | Implement classic 2-column checkout: Left column (Address & COD Confirmation), Right column (Sticky Order Summary). |
| **P1-5** | `AdminApplicationsPage.jsx` & Moderation Modals | Modals (`.modal-container`, `.modal-body`) have no CSS; render at bottom of page. | Admins cannot review seller KYC documents cleanly in a proper modal overlay. | Implement standardized accessible modal dialog system with backdrop blur, header, scrollable body, and action footer. |
| **P1-6** | `AccessBanner.jsx` | Pending Supabase banner wraps into 9 tight vertical lines on mobile, consuming half the viewport. | Degrades user experience on every page load on mobile devices. | Make banner dismissible with single-line truncation or compact mobile pill. |
| **P1-7** | Product Catalog Filters | Only category dropdown exists; no sorting, price range, distance, or in-stock filters. | Users cannot find specific items or sort by cheapest/nearest. | Add unified filter toolbar with Sort (Price, Distance, Rating), Distance Slider, and In-Stock toggle. |

### 9.3 Priority P2 (Polish, Micro-Interactions & Visual Refinement)

| # | Page / Component | Current Problem | Why It Is a Problem | Recommended Solution |
| :--- | :--- | :--- | :--- | :--- |
| **P2-1** | Navbar User Menus | User name and avatar overlap in some views (`PPriya Verma`); desktop hamburger icon appears next to Sign Out. | Cluttered header; visual artifact from unhidden mobile icons. | Clean up desktop header layout, separate avatar from display name, hide hamburger on screens > 1024px. |
| **P2-2** | Empty States | Empty states across Catalog, Cart, and Admin use inconsistent markup (`empty-state-card` vs `empty-state-box`). | Inconsistent visual treatment across pages. | Create standardized empty state component with friendly vector illustration, clear title, helper text, and CTA. |
| **P2-3** | Password Input | Toggle button uses raw OS emojis `👁️` / `🙈` which shift layout. | Inconsistent rendering across Windows/Mac/Android/iOS. | Replace with crisp SVG eye / eye-off icons. |
| **P2-4** | Quantity Steppers | Unstyled browser buttons `[-]` `[+]` in cart. | Feels like a school project rather than a consumer app. | Design polished rounded pill stepper with hover transitions and disabled minimum state. |
| **P2-5** | Image Loading & Fallbacks | Generic placeholder images fallback to guitars or unformatted Unsplash urls. | Misleading product representation during demo/test. | Provide domain-specific fallbacks (electronics placeholder, grocery placeholder) with subtle shimmer loading skeleton. |

---

## 10. Recommended Design System & Component Specifications

### 10.1 Color System (Hyperlocal Indian Commerce Palette)

```css
:root {
  /* Brand Primary: Trustworthy Royal Indigo */
  --brand-primary: #1e40af;
  --brand-primary-hover: #1d4ed8;
  --brand-primary-light: #eff6ff;
  --brand-primary-border: #bfdbfe;

  /* Commerce Accent: High-Converting Electric Indigo */
  --color-accent: #2563eb;
  --color-accent-hover: #1d4ed8;

  /* Trust & Verification: Fresh Emerald */
  --color-success: #059669;
  --color-success-light: #ecfdf5;
  --color-success-border: #a7f3d0;

  /* Urgency & Attention: Rich Amber / Gold */
  --color-warning: #d97706;
  --color-warning-light: #fffbeb;
  --color-warning-border: #fde68a;

  /* Errors & Destructive: Coral Rose */
  --color-danger: #dc2626;
  --color-danger-light: #fef2f2;
  --color-danger-border: #fecaca;

  /* Surface Neutrals */
  --surface-page: #f8fafc;
  --surface-card: #ffffff;
  --surface-muted: #f1f5f9;
  --surface-subtle: #f8fafc;
  
  /* Text Neutrals */
  --text-heading: #0f172a;
  --text-body: #334155;
  --text-muted: #64748b;
  --text-disabled: #94a3b8;

  /* Borders */
  --border-default: #e2e8f0;
  --border-subtle: #f1f5f9;
  --border-focus: #3b82f6;

  /* Shadows */
  --shadow-card: 0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.04);
  --shadow-card-hover: 0 10px 15px -3px rgba(15, 23, 42, 0.08), 0 4px 6px -4px rgba(15, 23, 42, 0.03);
  --shadow-modal: 0 20px 25px -5px rgba(15, 23, 42, 0.12), 0 8px 10px -6px rgba(15, 23, 42, 0.06);
}
```

### 10.2 Typography Scale
- **Display (Hero H1):** `36px` (Mobile: `28px`), Line-height: `1.2`, Weight: `800`
- **H1 (Page Titles):** `28px` (Mobile: `24px`), Line-height: `1.25`, Weight: `700`
- **H2 (Section Titles):** `22px` (Mobile: `20px`), Line-height: `1.3`, Weight: `700`
- **H3 (Card Titles):** `17px` (Mobile: `16px`), Line-height: `1.35`, Weight: `600`
- **Body Regular:** `14px`, Line-height: `1.5`, Weight: `400`
- **Body Medium (UI Labels):** `14px`, Line-height: `1.4`, Weight: `500`
- **Small (Meta & Helper):** `12px`, Line-height: `1.4`, Weight: `500`
- **Micro (Badges & Chips):** `11px`, Line-height: `1.2`, Weight: `600`, Letter-spacing: `0.02em`

### 10.3 Institutional Marketplace Product Card Blueprint

```
+-------------------------------------------------------------+
| [📍 1.2 km away]                [❤️ Wishlist]  [20% OFF]     |
|                                                             |
|                   [ Product Image (4:3) ]                   |
|                   Object-fit: contain/cover                 |
|                                                             |
+-------------------------------------------------------------+
| ELECTRONICS • LED LIGHTING                                  |
| Philips 10W Smart LED Bulb (B22)                            |
| 🏪 Sharma Electronics & Hardware  [🛡️ KYC Verified]         |
+-------------------------------------------------------------+
| ₹280  ~~₹349~~                        🟢 In Stock (45)      |
| Pay Cash on Delivery or In-Store                            |
+-------------------------------------------------------------+
| [ Add to Bag 🛒 ]              [ ⚖️ Compare ]   [ Details ]  |
+-------------------------------------------------------------+
```

### 10.4 Unified CTA Hierarchy
1. **Primary Action (Buy / Add to Bag / Submit Order):** High-contrast solid Indigo button with subtle hover lift and active scale.
2. **Secondary Commerce Action (Quick COD Buy):** Solid Emerald button (`#059669`) reserved exclusively for instant checkout.
3. **Tertiary Action (Compare / View Shop):** Crisp 1.5px border outline button with brand color hover fill.
4. **Subtle Action (Details / Dismiss / Reset):** Ghost button with neutral hover background.
5. **Destructive Action (Delete Product / Cancel Order):** Light rose pill (`#fef2f2`) with red text (`#dc2626`).

---

## 11. Practical Phased Implementation Plan

```mermaid
graph TD
    P1["Phase 1: Design Foundation & Token Architecture"] --> P2["Phase 2: Public Landing & Auth Experience"]
    P2 --> P3["Phase 3: Customer Marketplace & Catalog"]
    P3 --> P4["Phase 4: Product Details, Compare, Cart & Checkout"]
    P4 --> P5["Phase 5: Seller Portal Polish"]
    P5 --> P6["Phase 6: Admin Portal Governance UI"]
    P6 --> P7["Phase 7: Comprehensive Mobile & Responsive Overhaul"]
    P7 --> P8["Phase 8: Accessibility & Touch-Target Remediation"]
    P8 --> P9["Phase 9: Final Multi-Role Visual QA & E2E Validation"]
```

---

### PHASE 1 — Design Foundation & Token Architecture
* **Target Files:**
  - `src/App.css`
  - `src/index.css`
  - `src/index.html`
* **Design Changes:**
  - Modernize `:root` design tokens: Colors, typography scale, spacing units, elevation shadows, radius tokens.
  - Establish base utility classes: `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-outline`, `.btn-ghost`, `.badge`, `.card`, `.input-field`.
  - Fix font-smoothing, scrollbar styles, and default tap-highlight colors.
* **UX Changes:** Eliminates jarring transitions between pages; creates a consistent design language.
* **Risk of Breaking Functionality:** None. Pure stylesheet foundation.
* **Testing Required:** `npm run build` and `npm run lint`.

---

### PHASE 2 — Public & Landing Experience
* **Target Files:**
  - `src/components/layouts/PublicLayout.jsx`
  - `src/pages/public/LandingPage.jsx`
  - `src/pages/public/AboutPage.jsx`
  - `src/pages/auth/LoginPage.jsx`
  - `src/pages/auth/SignupChoicePage.jsx`
  - `src/pages/auth/CustomerSignupPage.jsx`
  - `src/pages/auth/SellerApplicationPage.jsx`
* **Design Changes:**
  - Redesign Landing Hero: Add visual search bar with location radius, popular category icons (Electronics, Groceries, Hardware, Auto), and live product carousel.
  - Fix SVG eye/eye-off toggle in `LoginPage`.
  - Add stepped progress indicators to `SellerApplicationPage`.
  - Fix mobile menu drawer styling and smooth transition.
* **UX Changes:** Instant clarity on what ShopNear is; immediate product discovery on first fold; friction-free signup.
* **Risk of Breaking Functionality:** Low. Form submission handlers and Supabase Auth calls must remain completely untouched.
* **Testing Required:** Auth flow test, guest navigation test, mobile drawer test.

---

### PHASE 3 — Customer Marketplace & Catalog
* **Target Files:**
  - `src/components/layouts/CustomerLayout.jsx`
  - `src/pages/customer/CustomerDashboard.jsx`
  - `src/pages/customer/CustomerProductsPage.jsx`
  - `src/pages/customer/CustomerSellersPage.jsx`
  - `src/pages/customer/CustomerSellerDetails.jsx`
  - `src/pages/customer/CustomerWishlistPage.jsx`
* **Design Changes:**
  - Implement the 208 missing CSS classes for `.customer-welcome-hero`, `.quick-access-grid`, `.quick-card`, and wishlist grid.
  - Redesign product card: Add discount `% OFF` badge, wishlist toggle button, distance badge, and verified merchant link.
  - Implement full filter toolbar: Category pills, Price sort, Distance sort, In-Stock filter.
* **UX Changes:** Smooth, rapid catalog scanning; clear savings and distance; effortless wishlist saving.
* **Risk of Breaking Functionality:** Low. Ensure `handleAddToCart` and filtering callbacks preserve exact state.
* **Testing Required:** Catalog search test, category filter test, wishlist add/remove test.

---

### PHASE 4 — Product Details, Compare, Cart & Checkout
* **Target Files:**
  - `src/pages/customer/CustomerProductDetails.jsx`
  - `src/pages/customer/CustomerComparePage.jsx`
  - `src/pages/customer/CustomerCartPage.jsx`
  - `src/pages/customer/CustomerCheckoutPage.jsx`
  - `src/pages/customer/CustomerOrdersPage.jsx`
  - `src/pages/customer/CustomerOrderDetailsPage.jsx`
* **Design Changes:**
  - Product Details: High-res gallery layout, verified shop info card with map/walk-in directions, sticky bottom buy bar on mobile.
  - Compare Matrix: Responsive horizontal swipeable cards on mobile; fixed category select; highlighted "Best Value" and "Nearest" badges.
  - Cart: Fix broken order summary labels (`Items Subtotal: ₹...`), unstyled quantity buttons, and footer spacing.
  - Checkout: 2-column layout with sticky order summary, delivery instructions, and COD confirmation guarantee banner.
  - Orders: Clean step progress tracking bar (`Order Placed` -> `Confirmed` -> `Out for Delivery` -> `Delivered`).
* **UX Changes:** Frictionless purchase flow with zero layout shift; confidence in COD order delivery.
* **Risk of Breaking Functionality:** Medium. Must preserve exact order placement payload (`payment_method: 'cod'`) and database columns.
* **Testing Required:** Full end-to-end checkout test, cart quantity adjustment test, order receipt render test.

---

### PHASE 5 — Seller Portal Modernization
* **Target Files:**
  - `src/components/layouts/SellerLayout.jsx`
  - `src/pages/seller/SellerDashboardOverview.jsx`
  - `src/pages/seller/SellerProductsPage.jsx`
  - `src/pages/seller/SellerOrdersPage.jsx`
  - `src/pages/seller/SellerReviewsPage.jsx`
  - `src/pages/seller/SellerPremiumPage.jsx`
  - `src/pages/seller/SellerProfilePage.jsx`
  - `src/pages/seller/SellerSettingsPage.jsx`
* **Design Changes:**
  - Fix mobile header overflow in `SellerLayout` (`flex-wrap: wrap`, proper spacing).
  - Implement missing premium plan cards (`.plans-grid`, `.plan-header`, `.plan-pricing`).
  - Upgrade Product Catalog & Stock table: Add search filter, stock alert badges (Low Stock / Out of Stock), and clean modal dialogs.
  - Orders pipeline: Kanban/stepped card list with quick status change buttons (`Accept Order`, `Dispatch`, `Delivered`).
* **UX Changes:** Professional merchant experience; easy stock updates on smartphones; clear monetization value in premium plans.
* **Risk of Breaking Functionality:** Low. Seller product updates and order status mutations must remain strictly preserved.
* **Testing Required:** Seller inventory edit test, order fulfillment status change test.

---

### PHASE 6 — Admin Portal Governance UI
* **Target Files:**
  - `src/components/layouts/AdminLayout.jsx`
  - `src/pages/admin/AdminDashboardOverview.jsx`
  - `src/pages/admin/AdminApplicationsPage.jsx`
  - `src/pages/admin/AdminProductsPage.jsx`
  - `src/pages/admin/AdminSellersPage.jsx`
  - `src/pages/admin/AdminCustomersPage.jsx`
  - `src/pages/admin/AdminPromotionsPage.jsx`
  - `src/pages/admin/AdminReportsPage.jsx`
  - `src/pages/admin/AdminAuditPage.jsx`
* **Design Changes:**
  - Fix sidebar color contrast: Replace dark-blue text on dark navy with crisp high-contrast slate `#f1f5f9`.
  - Style modal dialogs for inspecting merchant trade licenses and store photos.
  - Add accessible labels (`aria-label`) to all search inputs across moderation tables.
* **UX Changes:** High-efficiency compliance workspace for platform administrators.
* **Risk of Breaking Functionality:** Low. Admin KYC approval and product moderation logic must remain intact.
* **Testing Required:** Admin application approval test, product moderation test, audit log filter test.

---

### PHASE 7 — Responsive & Mobile Overhaul
* **Target Files:**
  - `src/App.css`
  - All page layouts
* **Design Changes:**
  - Eliminate all 24 horizontal overflow points (`overflow-x: hidden` safety guardrails, responsive tables with horizontal scroll containers).
  - Mobile bottom navigation bar for Customer Portal (`Explore`, `Compare`, `Orders`, `Bag`, `Profile`).
  - Fluid padding system: `16px` on mobile, `24px` on tablet, `32px` on desktop.
* **UX Changes:** Native app-like feel on mobile browsers; no pinching or horizontal panning.
* **Risk of Breaking Functionality:** Low.
* **Testing Required:** Automated viewport test at 360px, 375px, 414px, 768px, 1024px, 1280px, 1440px.

---

### PHASE 8 — Accessibility & Polish
* **Target Files:**
  - All form components
  - `src/App.css`
* **Design Changes:**
  - Enforce minimum touch target height: `min-height: 44px` on all interactive buttons, steppers, and inputs.
  - Add high-visibility focus rings (`focus-visible: 2px solid var(--color-accent)`).
  - Add `<label>` and `aria-label` to every input and icon button.
  - Micro-interactions: Smooth button active press states, skeleton loading placeholders, toast notifications.
* **UX Changes:** Complete compliance with accessibility standards; delightful, tactile user feedback.
* **Risk of Breaking Functionality:** None.
* **Testing Required:** Keyboard tab navigation test, Lighthouse Accessibility audit.

---

### PHASE 9 — Final Multi-Role Visual QA & E2E Validation
* **Target Files:**
  - Automated test suites (`scripts/smoke-test-production.js`, `scripts/audit-visual.js`, `scripts/test-e2e.js`)
* **Execution:**
  - Re-run full Puppeteer screenshot test across all 71 viewports.
  - Verify 0 horizontal overflows, 0 touch target failures, 0 missing CSS classes.
  - Execute full customer-to-order-to-delivery E2E smoke test.
* **Output:** Clean visual comparison report confirming before-and-after improvements.

---

## 12. Verification & Safety Constraints

During the execution of this design blueprint:
1. **Zero Database / Schema Alterations:** Supabase tables, columns, foreign keys, and indexes must not be modified.
2. **Zero RLS / Policy Alterations:** Security rules must remain strictly intact.
3. **Zero Auth / Role Logic Alterations:** Role guards in `ProtectedRoute.jsx` and `authService.js` must remain untouched.
4. **Preserve Exact Order Payload:** `payment_method = 'cod'` must continue to be sent on checkout.
5. **No Fake Data / Manipulated Claims:** All reviews, ratings, distances, and verification statuses must continue to derive directly from authentic database state.

---

## 13. Conclusion

ShopNear's core technology is proven and production-ready. By methodically executing the 9-phase design blueprint outlined above, ShopNear will elevate from an unpolished prototype into an authoritative, consumer-loved hyperlocal marketplace that looks, feels, and converts like a serious commercial platform.

