import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './ProtectedRoute'

// Layouts
import { PublicLayout } from './components/layouts/PublicLayout'
import { CustomerLayout } from './components/layouts/CustomerLayout'
import { SellerLayout } from './components/layouts/SellerLayout'
import { AdminLayout } from './components/layouts/AdminLayout'

// Public Pages
import { LandingPage } from './pages/public/LandingPage'
import { AboutPage } from './pages/public/AboutPage'
import { NotFoundPage } from './pages/public/NotFoundPage'

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage'
import { SignupChoicePage } from './pages/auth/SignupChoicePage'
import { CustomerSignupPage } from './pages/auth/CustomerSignupPage'
import { SellerApplicationPage } from './pages/auth/SellerApplicationPage'

// Seller Status Pages
import { SellerPendingPage } from './pages/seller/SellerPendingPage'
import { SellerStatusPage } from './pages/seller/SellerStatusPage'

// Seller Portal Pages
import { SellerDashboardOverview } from './pages/seller/SellerDashboardOverview'
import { SellerProductsPage } from './pages/seller/SellerProductsPage'
import { SellerOrdersPage } from './pages/seller/SellerOrdersPage'
import { SellerReviewsPage } from './pages/seller/SellerReviewsPage'
import { SellerPremiumPage } from './pages/seller/SellerPremiumPage'
import { SellerProfilePage } from './pages/seller/SellerProfilePage'
import { SellerSettingsPage } from './pages/seller/SellerSettingsPage'

// Customer Portal Pages
import { CustomerDashboard } from './pages/customer/CustomerDashboard'
import { CustomerProductsPage } from './pages/customer/CustomerProductsPage'
import { CustomerProductDetails } from './pages/customer/CustomerProductDetails'
import { CustomerComparePage } from './pages/customer/CustomerComparePage'
import { CustomerSellersPage } from './pages/customer/CustomerSellersPage'
import { CustomerSellerDetails } from './pages/customer/CustomerSellerDetails'
import { CustomerCartPage } from './pages/customer/CustomerCartPage'
import { CustomerCheckoutPage } from './pages/customer/CustomerCheckoutPage'
import { CustomerOrdersPage } from './pages/customer/CustomerOrdersPage'
import { CustomerOrderDetailsPage } from './pages/customer/CustomerOrderDetailsPage'
import { CustomerWishlistPage } from './pages/customer/CustomerWishlistPage'
import { CustomerProfilePage } from './pages/customer/CustomerProfilePage'

// Admin Portal Pages
import { AdminDashboardOverview } from './pages/admin/AdminDashboardOverview'
import { AdminApplicationsPage } from './pages/admin/AdminApplicationsPage'
import { AdminProductsPage } from './pages/admin/AdminProductsPage'
import { AdminSellersPage } from './pages/admin/AdminSellersPage'
import { AdminCustomersPage } from './pages/admin/AdminCustomersPage'
import { AdminPromotionsPage } from './pages/admin/AdminPromotionsPage'
import { AdminReportsPage } from './pages/admin/AdminReportsPage'
import { AdminAuditPage } from './pages/admin/AdminAuditPage'

import './App.css'

export default function App() {
  return (
    <Routes>
      {/* ========================================================= */}
      {/* 1. PUBLIC GUEST & AUTH AREA */}
      {/* ========================================================= */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupChoicePage />} />
        <Route path="/signup/customer" element={<CustomerSignupPage />} />
        <Route path="/customer/signup" element={<CustomerSignupPage />} />
        <Route path="/seller/apply" element={<SellerApplicationPage />} />
        <Route path="/seller/signup" element={<SellerApplicationPage />} />

        {/* Seller Status Pages (when not yet approved) */}
        <Route
          path="/seller/pending"
          element={
            <ProtectedRoute requiredRole="seller" allowPendingSeller={true}>
              <SellerPendingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/seller/application-status"
          element={
            <ProtectedRoute requiredRole="seller" allowPendingSeller={true}>
              <SellerStatusPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* ========================================================= */}
      {/* 2. CUSTOMER PORTAL */}
      {/* ========================================================= */}
      <Route
        path="/customer"
        element={
          <ProtectedRoute requiredRole="customer">
            <CustomerLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<CustomerDashboard />} />
        <Route path="products" element={<CustomerProductsPage />} />
        <Route path="products/:id" element={<CustomerProductDetails />} />
        <Route path="product/:id" element={<CustomerProductDetails />} />
        <Route path="compare" element={<CustomerComparePage />} />
        <Route path="sellers" element={<CustomerSellersPage />} />
        <Route path="sellers/:id" element={<CustomerSellerDetails />} />
        <Route path="seller/:id" element={<CustomerSellerDetails />} />
        <Route path="cart" element={<CustomerCartPage />} />
        <Route path="checkout" element={<CustomerCheckoutPage />} />
        <Route path="orders" element={<CustomerOrdersPage />} />
        <Route path="orders/:id" element={<CustomerOrderDetailsPage />} />
        <Route path="wishlist" element={<CustomerWishlistPage />} />
        <Route path="profile" element={<CustomerProfilePage />} />
      </Route>

      {/* ========================================================= */}
      {/* 3. SELLER PORTAL (Strictly Approved Sellers Only) */}
      {/* ========================================================= */}
      <Route
        path="/seller"
        element={
          <ProtectedRoute requiredRole="seller">
            <SellerLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<SellerDashboardOverview />} />
        <Route path="products" element={<SellerProductsPage />} />
        <Route path="orders" element={<SellerOrdersPage />} />
        <Route path="reviews" element={<SellerReviewsPage />} />
        <Route path="premium" element={<SellerPremiumPage />} />
        <Route path="profile" element={<SellerProfilePage />} />
        <Route path="settings" element={<SellerSettingsPage />} />
      </Route>

      {/* ========================================================= */}
      {/* 4. PRIVATE ADMIN PORTAL (Admins Only) */}
      {/* ========================================================= */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboardOverview />} />
        <Route path="applications" element={<AdminApplicationsPage />} />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="sellers" element={<AdminSellersPage />} />
        <Route path="customers" element={<AdminCustomersPage />} />
        <Route path="promotions" element={<AdminPromotionsPage />} />
        <Route path="reports" element={<AdminReportsPage />} />
        <Route path="audit" element={<AdminAuditPage />} />
      </Route>

      {/* ========================================================= */}
      {/* 5. LEGACY ROUTE REDIRECTS & 404 NOT FOUND */}
      {/* ========================================================= */}
      <Route path="/cart" element={<Navigate to="/customer/cart" replace />} />
      <Route path="/checkout" element={<Navigate to="/customer/checkout" replace />} />
      <Route path="/orders" element={<Navigate to="/customer/orders" replace />} />
      <Route path="/compare" element={<Navigate to="/customer/compare" replace />} />
      <Route path="/products" element={<Navigate to="/customer/products" replace />} />
      <Route path="/admin/dashboard" element={<Navigate to="/admin" replace />} />

      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
