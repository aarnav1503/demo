import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { ToastProvider } from './context/ToastContext';
import { CustomerLayout } from './layouts/CustomerLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { EmptyState, PageLoader } from './components/common/UI';
import { SplashLoader } from './components/common/SplashLoader';

// Lazy-loaded customer pages
const HomePage = lazy(() => import('./pages/customer/HomePage').then((m) => ({ default: m.HomePage })));
const MedicinesPage = lazy(() => import('./pages/customer/MedicinesPage').then((m) => ({ default: m.MedicinesPage })));
const HealthcarePage = lazy(() => import('./pages/customer/HealthcarePage').then((m) => ({ default: m.HealthcarePage })));
const ProductDetailsPage = lazy(() => import('./pages/customer/ProductDetailsPage').then((m) => ({ default: m.ProductDetailsPage })));
const CartPage = lazy(() => import('./pages/customer/CartPage').then((m) => ({ default: m.CartPage })));
const CheckoutPage = lazy(() => import('./pages/customer/CheckoutPage').then((m) => ({ default: m.CheckoutPage })));
const LoginPage = lazy(() => import('./pages/customer/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/customer/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const ProfilePage = lazy(() => import('./pages/customer/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const OrdersPage = lazy(() => import('./pages/customer/OrdersPage').then((m) => ({ default: m.OrdersPage })));
const AboutPage = lazy(() => import('./pages/customer/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('./pages/customer/ContactPage').then((m) => ({ default: m.ContactPage })));

// Lazy-loaded admin pages
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));
const AdminProductsPage = lazy(() => import('./pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage })));
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage })));
const AdminInventoryPage = lazy(() => import('./pages/admin/AdminInventoryPage').then((m) => ({ default: m.AdminInventoryPage })));
const AdminOrdersPage = lazy(() => import('./pages/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage })));
const AdminCustomersPage = lazy(() => import('./pages/admin/AdminCustomersPage').then((m) => ({ default: m.AdminCustomersPage })));
const AdminPrescriptionsPage = lazy(() => import('./pages/admin/AdminPrescriptionsPage').then((m) => ({ default: m.AdminPrescriptionsPage })));
const AdminReportsPage = lazy(() => import('./pages/admin/AdminReportsPage').then((m) => ({ default: m.AdminReportsPage })));

function NotFound() {
  return (
    <div className="container" style={{ paddingBlock: '6rem' }}>
      <EmptyState
        title="Page not found"
        description="The dispensary page you requested does not exist or may have moved."
        action={<Link to="/" className="btn btn-primary">Return Home</Link>}
      />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <StoreProvider>
        <SplashLoader />
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Customer Storefront Routes (12 pages) */}
              <Route element={<CustomerLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/medicines" element={<MedicinesPage />} />
                <Route path="/healthcare" element={<HealthcarePage />} />
                <Route path="/product/:id" element={<ProductDetailsPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/orders" element={<OrdersPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="*" element={<NotFound />} />
              </Route>

              {/* Administrative Operations Routes (8 pages) */}
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboardPage />} />
                <Route path="products" element={<AdminProductsPage />} />
                <Route path="categories" element={<AdminCategoriesPage />} />
                <Route path="inventory" element={<AdminInventoryPage />} />
                <Route path="orders" element={<AdminOrdersPage />} />
                <Route path="customers" element={<AdminCustomersPage />} />
                <Route path="prescriptions" element={<AdminPrescriptionsPage />} />
                <Route path="reports" element={<AdminReportsPage />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </StoreProvider>
    </ToastProvider>
  );
}
