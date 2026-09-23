# ShopNear Page-by-Page QA Scorecard

A thorough, route-by-route diagnostic evaluation assessing visual consistency, spacing, alignment, typography, responsiveness, usability, interaction quality, content hierarchy, accessibility, and overall defect count across all 33 registered routes in ShopNear.

---

### Route Inventory by Portal
1. **Public & Auth (8 routes)**: `/`, `/about`, `/login`, `/signup`, `/signup/customer`, `/seller/apply`, `/seller/pending`, `/seller/application-status`
2. **Customer Portal (12 routes)**: `/customer`, `/customer/products`, `/customer/products/:id`, `/customer/compare`, `/customer/sellers`, `/customer/sellers/:id`, `/customer/cart`, `/customer/checkout`, `/customer/orders`, `/customer/orders/:id`, `/customer/wishlist`, `/customer/profile`
3. **Seller Portal (7 routes)**: `/seller`, `/seller/products`, `/seller/orders`, `/seller/reviews`, `/seller/premium`, `/seller/profile`, `/seller/settings`
4. **Admin Portal (8 routes)**: `/admin`, `/admin/applications`, `/admin/products`, `/admin/sellers`, `/admin/customers`, `/admin/promotions`, `/admin/reports`, `/admin/audit`

---

## 1. Public & Auth Pages

### 1. `/` (Public Landing Page)
- **Visual Consistency:** High (Consistent brand colors, clean card borders, sharp icons).
- **Spacing:** Good (24px padding on sections, 16px gaps between category chips).
- **Alignment:** Clean hero alignment; category pills wrap naturally.
- **Typography:** Strong (H1 `2.75rem` bold; subtitle `1.15rem` readable).
- **Responsiveness:** Good; search placeholder wraps tightly on 375px (`DEF-16`).
- **Usability:** High (Search input guides users, clear "Explore" and "Register" CTAs).
- **Interaction Quality:** Smooth button hover and focus transitions.
- **Content Hierarchy:** Logical: Value Prop → Search → Trust Pillars → Categories → Merchant Callout.
- **Accessibility:** Good; contrast ratios >= 4.5:1.
- **Overall Defect Count:** 1 (P3: `DEF-16`).

### 2. `/about` (About ShopNear Page)
- **Visual Consistency:** High (Matches public theme and typography).
- **Spacing:** Generous (32px section margins, comfortable line spacing).
- **Alignment:** Centered mission statement, 3-column benefits grid.
- **Typography:** Balanced, excellent readability.
- **Responsiveness:** Flawless down to 375px (cards collapse to single column).
- **Usability:** Informative and transparent about hyper-local benefits.
- **Interaction Quality:** Clean link transitions.
- **Content Hierarchy:** Problem statement → Solution → Benefits to Shopper & Seller.
- **Accessibility:** High (Text contrast > 7:1).
- **Overall Defect Count:** 0.

### 3. `/login` (User & Merchant Login)
- **Visual Consistency:** High (Centered card with brand logo and portal badge).
- **Spacing:** Balanced (24px card padding, 16px input gaps).
- **Alignment:** Perfectly centered on all viewports.
- **Typography:** Clean label hierarchy; password toggle icon aligned.
- **Responsiveness:** Adapts smoothly across mobile and desktop.
- **Usability:** High; clear error feedback and password visibility toggle.
- **Interaction Quality:** Input focus rings and button loading states are responsive.
- **Content Hierarchy:** Logo → Headline → Form → Actions → Onboarding link.
- **Accessibility:** Proper `label htmlFor` bindings and high-contrast inputs.
- **Overall Defect Count:** 0.

### 4. `/signup` (Onboarding Choice Gateway)
- **Visual Consistency:** Good; matches brand theme.
- **Spacing:** 20px card padding, 24px grid gap on desktop.
- **Alignment:** **Defective (`DEF-10`)**: 18px vertical button baseline delta between Shopper and Seller cards.
- **Typography:** Clear headings and supporting copy.
- **Responsiveness:** Stacks vertically on mobile; side-by-side on desktop.
- **Usability:** Simple, binary choice for onboarding.
- **Interaction Quality:** Card hover elevates slightly; buttons are clickable.
- **Content Hierarchy:** Clear distinction between Shopper and Merchant paths.
- **Accessibility:** High contrast, legible typography.
- **Overall Defect Count:** 1 (P2: `DEF-10`).

### 5. `/signup/customer` (Customer Registration)
- **Visual Consistency:** High (Consistent with `/login` and `/signup`).
- **Spacing:** Well-distributed vertical form rhythm.
- **Alignment:** Left-aligned form fields with centered submit button.
- **Typography:** Input labels bold and legible; placeholder text clear.
- **Responsiveness:** Form card stays bounded within 375px mobile screens.
- **Usability:** Straightforward onboarding; optional delivery address field.
- **Interaction Quality:** Clear client-side validation triggers.
- **Content Hierarchy:** Name → Email & Mobile → Address → Password.
- **Accessibility:** Accessible form controls and focus outlines.
- **Overall Defect Count:** 0.

### 6. `/seller/apply` (Merchant Onboarding Form)
- **Visual Consistency:** High (3-step progress indicator and clean sections).
- **Spacing:** 20px section padding, 16px field spacing.
- **Alignment:** 2-column input grid on desktop, 1-column on mobile.
- **Typography:** Form group titles uppercase with distinct color.
- **Responsiveness:** Step indicator compacts gracefully on 375px mobile.
- **Usability:** Clear progress feedback for KYC document upload.
- **Interaction Quality:** Form step validation operates cleanly.
- **Content Hierarchy:** Merchant Info → Physical Store Details → KYC Documentation.
- **Accessibility:** High-contrast labels and required indicators.
- **Overall Defect Count:** 0.

### 7. `/seller/pending` (Application Under Review)
- **Visual Consistency:** High (Calm, reassuring amber verification theme).
- **Spacing:** Balanced card padding and centered illustration.
- **Alignment:** Perfectly centered.
- **Typography:** Clear headings explaining the 24-hour review window.
- **Responsiveness:** Responsive across all screen sizes.
- **Usability:** Provides clear status link to check review progress.
- **Interaction Quality:** Clean navigation triggers.
- **Content Hierarchy:** Icon → Headline → Explanation → Status action.
- **Accessibility:** High text contrast.
- **Overall Defect Count:** 0.

### 8. `/seller/application-status` (Application Status Tracker)
- **Visual Consistency:** Matches portal theme and verification stages.
- **Spacing:** 24px card padding.
- **Alignment:** Vertical stepper nicely aligned.
- **Typography:** Stage names bold; timestamp subtext subtle.
- **Responsiveness:** Fluid across mobile and desktop.
- **Usability:** Transparent verification timeline.
- **Interaction Quality:** Static tracker; reliable state rendering.
- **Content Hierarchy:** Application Reference → Timeline → Support info.
- **Accessibility:** Good contrast on active and completed milestones.
- **Overall Defect Count:** 0.

---

## 2. Customer Portal Pages

### 9. `/customer` (Customer Dashboard)
- **Visual Consistency:** Very High (Clean modern customer layout).
- **Spacing:** 24px grid gutters; 20px card padding.
- **Alignment:** Hero card, Live Pulse ribbon, and quick action tiles align cleanly.
- **Typography:** Crisp greeting typography; bold metric numbers.
- **Responsiveness:** Single-column stacked on mobile; 4-column tiles on desktop. Header clips profile menu on 1024px tablet landscape (`DEF-01`).
- **Usability:** Fast access to neighborhood products, comparison, and stores.
- **Interaction Quality:** Smooth hover on action cards.
- **Content Hierarchy:** Personal greeting → Neighborhood Pulse → Shortcuts → Featured Items.
- **Accessibility:** High contrast on all elements except tablet header overflow.
- **Overall Defect Count:** 1 (P1: `DEF-01`).

### 10. `/customer/products` (Product Catalog)
- **Visual Consistency:** High overall, but disrupted by uneven card heights.
- **Spacing:** 20px grid gap; 16px filter bar padding.
- **Alignment:** **Defective (`DEF-09`)**: Card heights vary up to 46px in same row; `Add to Cart` buttons misaligned vertically.
- **Typography:** Card title line clamps wrap at 2 lines; price tags bold.
- **Responsiveness:** 1 col (mobile), 2 cols (tablet), 3–4 cols (desktop). Header clips profile menu on 1024px (`DEF-01`).
- **Usability:** Fast instant search and category filtering without reloads.
- **Interaction Quality:** Wishlist heart toggle and Add to Cart operate smoothly.
- **Content Hierarchy:** Search/Filter Bar → Results count → Product Grid.
- **Accessibility:** Focus outlines and distinct price/discount badges.
- **Overall Defect Count:** 2 (P1: `DEF-01`, P2: `DEF-09`).

### 11. `/customer/products/:id` (Product Details)
- **Visual Consistency:** High (Gallery, badges, local seller card, guarantee box).
- **Spacing:** 24px layout gap; compact above-the-fold arrangement.
- **Alignment:** Two-column split on desktop (Image left, specs right).
- **Typography:** Bold H1 product title, distinct strike-through MRP.
- **Responsiveness:** Stacks cleanly on mobile with sticky buy options.
- **Usability:** High trust signals: Open-Box Guarantee, walk-in distance.
- **Interaction Quality:** Quantity selector, Add to Cart, Buy Now buttons responsive.
- **Content Hierarchy:** Breadcrumbs → Image & Main Specs → Seller Info → Guarantee → Specs.
- **Accessibility:** High contrast; clear alt tags and ARIA labels.
- **Overall Defect Count:** 1 (P1: `DEF-01` on 1024px header).

### 12. `/customer/compare` (Side-by-Side Comparison Matrix)
- **Visual Consistency:** High (Dynamic colgroup, sticky rows).
- **Spacing:** 16px cell padding; 12px pill chip gaps.
- **Alignment:** Attribute column fixed at ~24% on desktop; product columns equal.
- **Typography:** Compact attribute labels; bold product values.
- **Responsiveness:** Horizontal scroll container on mobile; vertical pill list.
- **Usability:** Side-by-side comparison of local specs, distance, and COD options.
- **Interaction Quality:** Category picker and product selection chips toggle instantly.
- **Content Hierarchy:** Header & Instructions → Product Picker Chips → Comparison Table.
- **Accessibility:** Clear contrast between alternating table rows.
- **Overall Defect Count:** 1 (P1: `DEF-01` on 1024px header).

### 13. `/customer/sellers` (Local Stores Directory)
- **Visual Consistency:** Very High (3 store cards have identical height and alignment).
- **Spacing:** 24px grid gap; 20px card padding.
- **Alignment:** Store name, category, address, Call, and WhatsApp buttons align horizontally.
- **Typography:** Store names bold; verified partner badge distinct.
- **Responsiveness:** 3 columns on desktop; 1 column on mobile.
- **Usability:** One-tap phone call and WhatsApp contact for offline queries.
- **Interaction Quality:** Hover elevations on store cards.
- **Content Hierarchy:** Header & verified badge → Store Cards → Contact triggers.
- **Accessibility:** High contrast on phone and WhatsApp buttons.
- **Overall Defect Count:** 1 (P1: `DEF-01` on 1024px header).

### 14. `/customer/sellers/:id` (Storefront Profile & In-Stock Items)
- **Visual Consistency:** High layout structure, but **Severely Defective Typography Contrast (`DEF-04`)**.
- **Spacing:** 24px section margins.
- **Alignment:** Clean card alignments.
- **Typography:** **Defective**: Address, owner name, and Google Maps button have dark slate text over deep blue background (< 2:1 contrast).
- **Responsiveness:** Adapts well, but text remains unreadable across all viewports.
- **Usability:** Offline visit details are obscured by poor contrast.
- **Interaction Quality:** Call and WhatsApp links trigger properly.
- **Content Hierarchy:** Hero Store Banner → About Store → In-Stock Catalog.
- **Accessibility:** **Fails WCAG AA severely** on the hero profile banner.
- **Overall Defect Count:** 2 (P1: `DEF-04`, P1: `DEF-01`).

### 15. `/customer/cart` (Shopping Bag)
- **Visual Consistency:** High (Empty state and populated item lists are well-styled).
- **Spacing:** 20px item card padding; 24px summary sidebar padding.
- **Alignment:** Stepper controls and price calculations align cleanly.
- **Typography:** Bold total amount; green "FREE" delivery text.
- **Responsiveness:** Stacks summary below items on mobile screens.
- **Usability:** Increments/decrements quantity with live price updates.
- **Interaction Quality:** Instant quantity update and item removal toast.
- **Content Hierarchy:** Items List (grouped by merchant) → Order Summary → Checkout CTA.
- **Accessibility:** Large click/tap targets on stepper (+ / -).
- **Overall Defect Count:** 1 (P1: `DEF-01` on 1024px header).

### 16. `/customer/checkout` (Checkout & Address Confirmation)
- **Visual Consistency:** High (Clean two-column layout with COD radio button).
- **Spacing:** 20px form padding; 16px order recap padding.
- **Alignment:** Input labels and address summary aligned.
- **Typography:** Clear checkout section headers; reassuring COD lock text.
- **Responsiveness:** Fluid single-column on mobile.
- **Usability:** 1-click place order with zero upfront payment risk.
- **Interaction Quality:** Submit button triggers live Supabase order placement.
- **Content Hierarchy:** Delivery Address → Payment Method (COD) → Order Summary → Submit.
- **Accessibility:** Distinct form focus rings and accessible radio button.
- **Overall Defect Count:** 1 (P1: `DEF-01` on 1024px header).

### 17. `/customer/orders` (Order History)
- **Visual Consistency:** High (Clean order cards with status badges).
- **Spacing:** 16px card spacing; 12px item list padding.
- **Alignment:** Order ID, date, status, and view details button align cleanly.
- **Typography:** Order ID monospace-style; total price highlighted.
- **Responsiveness:** Wraps cleanly across mobile and desktop.
- **Usability:** Direct access to tracking details.
- **Interaction Quality:** "View Order Details" navigates instantly.
- **Content Hierarchy:** Order Header (ID, Date, Badge) → Items Snippet → Total & CTA.
- **Accessibility:** Status badges have high contrast text.
- **Overall Defect Count:** 1 (P1: `DEF-01` on 1024px header).

### 18. `/customer/orders/:id` (Order Tracking & Milestones)
- **Visual Consistency:** High on desktop; **Defective on Mobile (`DEF-07`)**.
- **Spacing:** 24px card padding.
- **Alignment:** **Defective on 375px**: Milestone labels wrap into single letters (`Confirme d`, `Processin g`).
- **Typography:** Order total bold; milestone steps numbers centered.
- **Responsiveness:** Desktop horizontal stepper fits well; mobile 375px breaks.
- **Usability:** Reassuring milestone tracking and order item breakdown.
- **Interaction Quality:** Cancel button triggers confirmation modal.
- **Content Hierarchy:** Order ID & Date → Milestones → Purchased Items → Bill Breakdown.
- **Accessibility:** Active step green check icon is distinct.
- **Overall Defect Count:** 2 (P1: `DEF-07`, P1: `DEF-01`).

### 19. `/customer/wishlist` (Saved Items)
- **Visual Consistency:** Good; matches product catalog card style.
- **Spacing:** **Defective (`DEF-15`)**: Single item leaves ~75% empty whitespace.
- **Alignment:** Grid layout operates as expected.
- **Typography:** Price and title typography identical to catalog.
- **Responsiveness:** Responsive across breakpoints.
- **Usability:** Move to Cart and Remove actions work cleanly.
- **Interaction Quality:** Instant state toggle on remove.
- **Content Hierarchy:** Page Header → Item Grid → Move to Cart action.
- **Accessibility:** Clear contrast and accessible buttons.
- **Overall Defect Count:** 2 (P1: `DEF-01`, P3: `DEF-15`).

### 20. `/customer/profile` (Shopper Profile & Preferences)
- **Visual Consistency:** High (Card-based form layout with account status box).
- **Spacing:** 20px card padding; 16px form field spacing.
- **Alignment:** Form inputs aligned with two-column split on desktop.
- **Typography:** Clean label hierarchy; verified customer badge.
- **Responsiveness:** Single column on mobile; side-by-side on desktop.
- **Usability:** Easy address and phone number updates.
- **Interaction Quality:** Save changes button shows confirmation toast.
- **Content Hierarchy:** Personal Details Form → Account Standing → Local Preferences.
- **Accessibility:** Proper form labels and high contrast.
- **Overall Defect Count:** 1 (P1: `DEF-01` on 1024px header).

---

## 3. Seller Portal Pages

### 21. `/seller` (Seller Dashboard Overview)
- **Visual Consistency:** High (Sidebar, 4 KPI cards, incoming order card, promotion box).
- **Spacing:** 20px grid gaps; 20px card padding.
- **Alignment:** KPI cards align horizontally on desktop.
- **Typography:** Bold KPI numbers; clear subtitles.
- **Responsiveness:** Stacks cleanly on mobile.
- **Usability:** Immediate view of pending orders requiring confirmation.
- **Interaction Quality:** Quick links navigate directly to orders and products.
- **Content Hierarchy:** Merchant Profile Header → 4 KPI Cards → Recent Orders & Promotion.
- **Accessibility:** Distinct color coding for status badges.
- **Overall Defect Count:** 0.

### 22. `/seller/products` (Catalog & Inventory Table)
- **Visual Consistency:** Good on desktop, but **Defective Action Button (`DEF-13`)** and **Mobile Table Cut-off (`DEF-06`)** and **Add Product Modal Mobile Overflow (`DEF-03`)**.
- **Spacing:** 16px table padding.
- **Alignment:** Delete button clipped (`D...`) on 1280px laptops.
- **Typography:** Product title and price formatted cleanly.
- **Responsiveness:** Table cuts off after Category on mobile 375px (`DEF-06`).
- **Usability:** Merchants cannot see actions on mobile; add product modal submit button cut off (`DEF-03`).
- **Interaction Quality:** Offline pickup toggle updates state; Edit/Delete triggers modals.
- **Content Hierarchy:** Header & Add Button → Inventory Data Table → Add/Edit Modal.
- **Accessibility:** Form inputs inside modal are labeled.
- **Overall Defect Count:** 3 (P1: `DEF-03`, P1: `DEF-06`, P2: `DEF-13`).

### 23. `/seller/orders` (Order Fulfillment Pipeline)
- **Visual Consistency:** Good on desktop; **Defective on Mobile (`DEF-08`)** and **Ultra-wide Whitespace (`DEF-17`)**.
- **Spacing:** 16px order card padding; 12px status pill padding.
- **Alignment:** Mobile title clipped; Order number wraps to two lines (`Order #SN-` / `94281`).
- **Typography:** Large title `1.8rem` overflows 375px screens.
- **Responsiveness:** Mobile filter pills overflow without smooth touch scrolling.
- **Usability:** Status dropdown (`Pending` → `Delivered`) operates smoothly.
- **Interaction Quality:** Order status update triggers live database update.
- **Content Hierarchy:** Header & Filters → Order Cards → Customer Info & Status Dropdown.
- **Accessibility:** High contrast on COD and status badges.
- **Overall Defect Count:** 2 (P1: `DEF-08`, P3: `DEF-17`).

### 24. `/seller/reviews` (Customer Reviews Feed)
- **Visual Consistency:** High (Card-based review comments with star ratings).
- **Spacing:** 16px card spacing; 12px review metadata padding.
- **Alignment:** Star rating, reviewer name, date, and text align cleanly.
- **Typography:** Star icons gold; review text readable.
- **Responsiveness:** Scales gracefully down to 375px mobile.
- **Usability:** Clear community feedback visibility.
- **Interaction Quality:** Read-only feed; fast loading.
- **Content Hierarchy:** Overall Rating Summary → Individual Review Cards.
- **Accessibility:** High contrast text and distinct star colors.
- **Overall Defect Count:** 0.

### 25. `/seller/premium` (Store Visibility & Promotion Tiers)
- **Visual Consistency:** Good cards, but **Defective Button Baseline (`DEF-11`)**.
- **Spacing:** 24px grid gap; 24px card padding.
- **Alignment:** **Defective**: ~35px button baseline delta due to 4 vs 5 feature bullets.
- **Typography:** Bold monthly pricing (`₹499`, `₹999`); checkmarks green.
- **Responsiveness:** 2 columns on desktop; 1 column on mobile.
- **Usability:** Transparent explanation of monetization without bypassing verification.
- **Interaction Quality:** "Select Plan" buttons present; mock preview.
- **Content Hierarchy:** Anti-Corruption Rule Banner → Tier Cards (Spotlight vs Power).
- **Accessibility:** High text contrast.
- **Overall Defect Count:** 1 (P2: `DEF-11`).

### 26. `/seller/profile` (Physical Store Profile)
- **Visual Consistency:** High (Store details form, shareable customer link box).
- **Spacing:** 20px card padding; 16px form field spacing.
- **Alignment:** Clean two-column layout on desktop; single-column on mobile.
- **Typography:** Distinct label hierarchy; copy-link button styled cleanly.
- **Responsiveness:** Fluid across all tested viewports.
- **Usability:** One-click copy storefront link; open public profile link.
- **Interaction Quality:** Save changes triggers confirmation toast.
- **Content Hierarchy:** Store Details Form → Shareable Link Card.
- **Accessibility:** Proper form inputs and high contrast.
- **Overall Defect Count:** 0.

### 27. `/seller/settings` (Operational Settings)
- **Visual Consistency:** High (Categorized setting cards with toggle switches).
- **Spacing:** 20px card padding; 16px setting row spacing.
- **Alignment:** Setting description left, toggle switch right.
- **Typography:** Clean titles and helper explanations.
- **Responsiveness:** Toggles remain aligned on mobile screens.
- **Usability:** Easy toggle of SMS notifications, auto-accept orders, and holiday mode.
- **Interaction Quality:** Toggles animate smoothly without layout shifts.
- **Content Hierarchy:** Order Notifications → Fulfillment Settings → Account Controls.
- **Accessibility:** Toggles exceed 44px touch target guidelines.
- **Overall Defect Count:** 0.

---

## 4. Admin Portal Pages

### 28. `/admin` (Administration Control Center)
- **Visual Consistency:** High on desktop; **Defective on Tablet (`DEF-12`)**.
- **Spacing:** 20px grid gaps.
- **Alignment:** 5 KPI cards break into 3 + 2 layout on 768px tablet, leaving an awkward blank slot.
- **Typography:** Bold executive metrics; clear subtitles.
- **Responsiveness:** 5 columns on 1280px+; 1 column on mobile; awkward on 768px.
- **Usability:** High; urgent verification queue callout guides administrator focus.
- **Interaction Quality:** Action buttons navigate directly to respective moderation queues.
- **Content Hierarchy:** 5 Executive KPIs → Urgent Verification Queue Card.
- **Accessibility:** High contrast on status indicators.
- **Overall Defect Count:** 1 (P2: `DEF-12`).

### 29. `/admin/applications` (Seller Applications Queue)
- **Visual Consistency:** High on wide desktop; **Defective Table Clipping on 1280px (`DEF-05`)**, **Mobile Table Cut-off (`DEF-06`)**, and **Mobile KYC Modal Overlap & Clipping (`DEF-02`)**.
- **Spacing:** 16px table padding.
- **Alignment:** Actions column header clips to `ACTI` and button to `Vie...` on 1280px laptops.
- **Typography:** Merchant name and address bold; contact phone labeled.
- **Responsiveness:** Cuts off after Category on mobile; KYC modal overlaps close button.
- **Usability:** Admin cannot see action buttons on mobile or 1280px without guessing.
- **Interaction Quality:** View KYC opens modal; Approve and Reject actions function.
- **Content Hierarchy:** Header & Subtitle → Status Filter Tabs → Applications Table → KYC Modal.
- **Accessibility:** Badges have good contrast; modal text clips on mobile.
- **Overall Defect Count:** 3 (P1: `DEF-02`, P1: `DEF-05`, P1: `DEF-06`).

### 30. `/admin/products` (Product Moderation Catalog)
- **Visual Consistency:** High (Table fits comfortably on 1280px desktop).
- **Spacing:** 16px table padding.
- **Alignment:** Product thumbnail, seller, stock, and actions align cleanly.
- **Typography:** Product title and price formatted properly.
- **Responsiveness:** Table cuts off on mobile screens without scroll cue (`DEF-06`).
- **Usability:** Search bar and moderation status filter operate quickly.
- **Interaction Quality:** Quick Reject and Delete actions trigger instant confirmation.
- **Content Hierarchy:** Search & Filter Tabs → Moderation Table.
- **Accessibility:** Status badges have high contrast text.
- **Overall Defect Count:** 1 (P1: `DEF-06` on mobile).

### 31. `/admin/sellers` (Registered Merchant Directory)
- **Visual Consistency:** Good on wide screens; **Defective Actions Clipping on 1280px (`DEF-05`)** and **Mobile Table Cut-off (`DEF-06`)**.
- **Spacing:** 16px table padding.
- **Alignment:** Actions column clipped on 1280px (`Susp...`, `Block...`).
- **Typography:** Merchant name and verified partner badges formatted properly.
- **Responsiveness:** Cuts off after Location on mobile devices.
- **Usability:** Admin cannot cleanly identify Suspend vs Block buttons on 1280px.
- **Interaction Quality:** Filter tabs toggle active merchants.
- **Content Hierarchy:** Search & Filter Tabs → Merchant Directory Table.
- **Accessibility:** Badges have distinct color contrasts.
- **Overall Defect Count:** 2 (P1: `DEF-05`, P1: `DEF-06`).

### 32. `/admin/customers` (Customer Accounts Directory)
- **Visual Consistency:** High (6-column directory table fits comfortably on desktop).
- **Spacing:** 16px table padding; 12px search bar margin.
- **Alignment:** Customer name, email, phone, and order count align cleanly.
- **Typography:** Monospace phone numbers with phone emoji; active status green badge.
- **Responsiveness:** Cuts off on mobile phones without scroll cue (`DEF-06`).
- **Usability:** Easy search by name, email, or mobile number.
- **Interaction Quality:** Filter input responds instantly.
- **Content Hierarchy:** Search Input → Customer Accounts Table.
- **Accessibility:** High text contrast.
- **Overall Defect Count:** 1 (P1: `DEF-06` on mobile).

### 33. `/admin/promotions` (Monetization & Promotion Governance)
- **Visual Consistency:** Good; **Defective Button Baseline Delta (`DEF-11`)**.
- **Spacing:** 24px grid gap; 24px card padding.
- **Alignment:** ~35px vertical button offset due to 4 vs 5 feature bullets.
- **Typography:** Pricing numbers bold; policy explanation clear.
- **Responsiveness:** 2 columns on desktop; 1 column on mobile.
- **Usability:** Clear rule separation between marketing and verification.
- **Interaction Quality:** Configure Pricing buttons present.
- **Content Hierarchy:** Anti-Corruption Rules Card → Promotion Tier Cards.
- **Accessibility:** High contrast text.
- **Overall Defect Count:** 1 (P2: `DEF-11`).

### 34. `/admin/reports` (Trust & Safety Incident Reports)
- **Visual Consistency:** High on desktop; **Mobile Table Cut-off (`DEF-06`)**.
- **Spacing:** 16px table padding.
- **Alignment:** Report ID, complainant, target, reason, and action align cleanly.
- **Typography:** Report ID formatted cleanly; status amber badge.
- **Responsiveness:** Table cuts off after Target on mobile 375px.
- **Usability:** Direct "Investigate & Resolve" action button.
- **Interaction Quality:** Action triggers resolution dialog.
- **Content Hierarchy:** Header & Subtitle → Incident Reports Table.
- **Accessibility:** Distinct warning badges and high contrast.
- **Overall Defect Count:** 1 (P1: `DEF-06` on mobile).

### 35. `/admin/audit` (Administrative Audit Trail)
- **Visual Consistency:** High (Tamper-evident audit log table and JSON export button).
- **Spacing:** 16px table padding; 12px filter tabs margin.
- **Alignment:** Timestamp, action badge, target, and audit notes align cleanly.
- **Typography:** Monospace timestamps and event action badges.
- **Responsiveness:** Table cuts off on mobile phones without scroll cue (`DEF-06`).
- **Usability:** Export JSON Audit button allows quick platform compliance download.
- **Interaction Quality:** Audit keyword search and action filter tabs respond instantly.
- **Content Hierarchy:** Header & Export CTA → Keyword Filter & Tabs → Tamper-Evident Table.
- **Accessibility:** High contrast; clear badges.
- **Overall Defect Count:** 1 (P1: `DEF-06` on mobile).

---

## Scorecard Summary by Portal

| Portal | Total Routes | Zero-Defect Routes | Routes with Defects | Total Defects Registered |
|---|:---:|:---:|:---:|:---:|
| **Public & Auth** | 8 | 6 | 2 (`/`, `/signup`) | 2 |
| **Customer Portal** | 12 | 0 (all affected by `DEF-01` on 1024px) | 12 | 6 unique issues (14 route occurrences) |
| **Seller Portal** | 7 | 4 | 3 (`/seller/products`, `/seller/orders`, `/seller/premium`) | 5 unique issues (6 route occurrences) |
| **Admin Portal** | 8 | 0 (all tables affected by `DEF-06` on mobile) | 8 | 5 unique issues (9 route occurrences) |
| **Total** | **35** | **10** | **25** | **17 Unique Registered Defects** |


