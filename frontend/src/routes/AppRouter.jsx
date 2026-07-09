import { lazy, Suspense } from 'react'
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import { ProtectedRoute, RoleGuard, PublicRoute } from './ProtectedRoute'
import CustomerLayout from '@layouts/CustomerLayout'
import UserDashboardLayout from '@layouts/UserDashboardLayout'
import AdminLayout from '@layouts/AdminLayout'
import StaffLayout from '@layouts/StaffLayout'
import PageLoader from '@components/shared/PageLoader'

// ─── Customer Pages (lazy loaded) ─────────────────────────────────────────────
const HomePage = lazy(() => import('@pages/customer/HomePage'))
const ProductsPage = lazy(() => import('@pages/customer/ProductsPage'))
const ProductDetailPage = lazy(() => import('@pages/customer/ProductDetailPage'))
const CategoriesPage = lazy(() => import('@pages/customer/CategoriesPage'))
const DynamicPage = lazy(() => import('@pages/customer/DynamicPage'))
const CartPage = lazy(() => import('@pages/customer/CartPage'))
const CheckoutPage = lazy(() => import('@pages/customer/CheckoutPage'))
const OrderConfirmationPage = lazy(() => import('@pages/customer/OrderConfirmationPage'))
const LoginPage = lazy(() => import('@pages/customer/LoginPage'))
// Customer Dashboard
const DashboardPage = lazy(() => import('@pages/customer/dashboard/DashboardPage'))
const MyOrdersPage = lazy(() => import('@pages/customer/dashboard/MyOrdersPage'))
const OrderDetailPage = lazy(() => import('@pages/customer/dashboard/OrderDetailPage'))
const WishlistPage = lazy(() => import('@pages/customer/dashboard/WishlistPage'))
const ProfilePage = lazy(() => import('@pages/customer/dashboard/ProfilePage'))
const AddressesPage = lazy(() => import('@pages/customer/dashboard/AddressesPage'))

// ─── Admin Pages (lazy loaded) ────────────────────────────────────────────────
const AdminLoginPage = lazy(() => import('@pages/admin/AdminLoginPage'))
const AdminDashboard = lazy(() => import('@pages/admin/AdminDashboard'))
const AdminProducts = lazy(() => import('@pages/admin/AdminProducts'))
const AdminAddProduct = lazy(() => import('@pages/admin/AdminAddProduct'))
const AdminCategories = lazy(() => import('@pages/admin/AdminCategories'))
const AdminBrands = lazy(() => import('@pages/admin/AdminBrands'))
const AdminInventory = lazy(() => import('@pages/admin/AdminInventory'))
const AdminOrders = lazy(() => import('@pages/admin/AdminOrders'))
const AdminOrderDetail = lazy(() => import('@pages/admin/AdminOrderDetail'))
const AdminUsers = lazy(() => import('@pages/admin/AdminUsers'))
const AdminAnalytics = lazy(() => import('@pages/admin/AdminAnalytics'))
const AdminAccounting = lazy(() => import('@pages/admin/AdminAccounting'))
const AdminCoupons = lazy(() => import('@pages/admin/AdminCoupons'))
const AdminSettings = lazy(() => import('@pages/admin/AdminSettings'))
const AdminAddOrder = lazy(() => import('@pages/admin/AdminAddOrder'))
const AdminFraudChecker = lazy(() => import('@pages/admin/AdminFraudChecker'))
const AdminReturns = lazy(() => import('@pages/admin/AdminReturns'))
const AdminDeadStock = lazy(() => import('@pages/admin/AdminDeadStock'))
const AdminCampaignAnalytics = lazy(() => import('@pages/admin/AdminCampaignAnalytics'))
const AdminLogs = lazy(() => import('@pages/admin/AdminLogs'))
const AdminStaff = lazy(() => import('@pages/admin/AdminStaff'))
const AdminPermissions = lazy(() => import('@pages/admin/AdminPermissions'))

// Delivery pages
const AdminCourierSetup = lazy(() => import('@pages/admin/AdminCourierSetup'))
const AdminDeliveryTracking = lazy(() => import('@pages/admin/AdminDeliveryTracking'))
const AdminCodManagement = lazy(() => import('@pages/admin/AdminCodManagement'))
const AdminBanners = lazy(() => import('@pages/admin/AdminBanners'))

// ─── Staff Pages (lazy loaded) ────────────────────────────────────────────────
const StaffDashboard = lazy(() => import('@pages/staff/StaffDashboard'))
const StaffOrders = lazy(() => import('@pages/staff/StaffOrders'))
const StaffOrderDetail = lazy(() => import('@pages/staff/StaffOrderDetail'))

const SuspenseWrapper = ({ children }) => (
  <Suspense fallback={<PageLoader />}>{children}</Suspense>
)

const router = createBrowserRouter([
  // ─── Customer / Public ──────────────────────────────────────────────────────
  {
    path: '/',
    element: <CustomerLayout />,
    children: [
      { index: true, element: <SuspenseWrapper><HomePage /></SuspenseWrapper> },
      { path: 'products', element: <SuspenseWrapper><ProductsPage /></SuspenseWrapper> },
      { path: 'product/:slug', element: <SuspenseWrapper><ProductDetailPage /></SuspenseWrapper> },
      { path: 'categories', element: <SuspenseWrapper><CategoriesPage /></SuspenseWrapper> },
      { path: 'pages/:slug', element: <SuspenseWrapper><DynamicPage /></SuspenseWrapper> },
      { path: 'cart', element: <SuspenseWrapper><CartPage /></SuspenseWrapper> },
      {
        path: 'checkout',
        element: <SuspenseWrapper><CheckoutPage /></SuspenseWrapper>,
      },
      {
        path: 'order-confirmation/:id',
        element: <SuspenseWrapper><OrderConfirmationPage /></SuspenseWrapper>,
      },
      {
        path: 'login',
        element: <PublicRoute><SuspenseWrapper><LoginPage /></SuspenseWrapper></PublicRoute>,
      },
    ],
  },
  // ─── Customer Dashboard ─────────────────────────────────────────────────────
  {
    path: '/dashboard',
    element: <ProtectedRoute><CustomerLayout /></ProtectedRoute>,
    children: [
      {
        element: <UserDashboardLayout />,
        children: [
          { index: true, element: <SuspenseWrapper><DashboardPage /></SuspenseWrapper> },
          { path: 'orders', element: <SuspenseWrapper><MyOrdersPage /></SuspenseWrapper> },
          { path: 'orders/:id', element: <SuspenseWrapper><OrderDetailPage /></SuspenseWrapper> },
          { path: 'wishlist', element: <SuspenseWrapper><WishlistPage /></SuspenseWrapper> },
          { path: 'profile', element: <SuspenseWrapper><ProfilePage /></SuspenseWrapper> },
          { path: 'addresses', element: <SuspenseWrapper><AddressesPage /></SuspenseWrapper> },
        ],
      },
    ],
  },
  // ─── Admin / Staff Public ───────────────────────────────────────────────────
  {
    path: '/admin/login',
    element: <PublicRoute><SuspenseWrapper><AdminLoginPage /></SuspenseWrapper></PublicRoute>,
  },
  // ─── Admin Panel ────────────────────────────────────────────────────────────
  {
    path: '/admin',
    element: <ProtectedRoute><RoleGuard allowedRoles={['admin', 'manager', 'staff']}><AdminLayout /></RoleGuard></ProtectedRoute>,
    children: [
      { index: true, element: <SuspenseWrapper><AdminDashboard /></SuspenseWrapper> },
      { path: 'products', element: <SuspenseWrapper><AdminProducts /></SuspenseWrapper> },
      { path: 'products/add', element: <SuspenseWrapper><AdminAddProduct /></SuspenseWrapper> },
      { path: 'products/edit/:id', element: <SuspenseWrapper><AdminAddProduct /></SuspenseWrapper> },
      { path: 'products/categories', element: <SuspenseWrapper><AdminCategories /></SuspenseWrapper> },
      { path: 'products/brands', element: <SuspenseWrapper><AdminBrands /></SuspenseWrapper> },
      { path: 'products/inventory', element: <SuspenseWrapper><AdminInventory /></SuspenseWrapper> },
      { path: 'orders', element: <SuspenseWrapper><AdminOrders /></SuspenseWrapper> },
      { path: 'orders/add', element: <SuspenseWrapper><AdminAddOrder /></SuspenseWrapper> },
      { path: 'orders/:id', element: <SuspenseWrapper><AdminOrderDetail /></SuspenseWrapper> },
      { path: 'users', element: <SuspenseWrapper><AdminUsers /></SuspenseWrapper> },
      { path: 'analytics', element: <SuspenseWrapper><AdminAnalytics /></SuspenseWrapper> },
      { path: 'accounting', element: <SuspenseWrapper><AdminAccounting /></SuspenseWrapper> },
      { path: 'coupons', element: <SuspenseWrapper><AdminCoupons /></SuspenseWrapper> },
      { path: 'settings', element: <SuspenseWrapper><AdminSettings /></SuspenseWrapper> },
      { path: 'settings/:tab', element: <SuspenseWrapper><AdminSettings /></SuspenseWrapper> },
      { path: 'fraud-checker', element: <SuspenseWrapper><AdminFraudChecker /></SuspenseWrapper> },
      { path: 'returns', element: <SuspenseWrapper><AdminReturns /></SuspenseWrapper> },
      { path: 'dead-stock', element: <SuspenseWrapper><AdminDeadStock /></SuspenseWrapper> },
      { path: 'campaign-analytics', element: <SuspenseWrapper><AdminCampaignAnalytics /></SuspenseWrapper> },
      { path: 'security/admin-logs', element: <SuspenseWrapper><AdminLogs /></SuspenseWrapper> },
      { path: 'staff', element: <SuspenseWrapper><AdminStaff /></SuspenseWrapper> },
      { path: 'staff/permissions', element: <SuspenseWrapper><AdminPermissions /></SuspenseWrapper> },
      // Delivery
      { path: 'delivery/couriers',  element: <SuspenseWrapper><AdminCourierSetup /></SuspenseWrapper> },
      { path: 'delivery/tracking',  element: <SuspenseWrapper><AdminDeliveryTracking /></SuspenseWrapper> },
      { path: 'delivery/cod',       element: <SuspenseWrapper><AdminCodManagement /></SuspenseWrapper> },
      { path: 'banners',            element: <SuspenseWrapper><AdminBanners /></SuspenseWrapper> },

      // ─── Legacy / Dead Path Redirects ────────────────────────────────────────
      // Accounting sub-paths → AdminAccounting with tab param
      { path: 'accounting/sales', element: <Navigate to="/admin/accounting" replace /> },
      { path: 'accounting/pnl', element: <Navigate to="/admin/accounting" replace /> },
      { path: 'accounting/expenses', element: <Navigate to="/admin/accounting?tab=expenses" replace /> },
      { path: 'invoices', element: <Navigate to="/admin/accounting?tab=batches" replace /> },
      // Analytics sub-paths → AdminAnalytics
      { path: 'analytics/sales', element: <Navigate to="/admin/analytics" replace /> },
      { path: 'analytics/products', element: <Navigate to="/admin/analytics" replace /> },
    ],
  },
  // ─── Staff Panel ────────────────────────────────────────────────────────────
  {
    path: '/staff',
    element: <ProtectedRoute><RoleGuard allowedRoles={['staff', 'admin', 'manager']}><StaffLayout /></RoleGuard></ProtectedRoute>,
    children: [
      { index: true, element: <SuspenseWrapper><StaffDashboard /></SuspenseWrapper> },
      { path: 'orders', element: <SuspenseWrapper><StaffOrders /></SuspenseWrapper> },
      { path: 'orders/:id', element: <SuspenseWrapper><StaffOrderDetail /></SuspenseWrapper> },
    ],
  },
])

const AppRouter = () => <RouterProvider router={router} />

export default AppRouter
