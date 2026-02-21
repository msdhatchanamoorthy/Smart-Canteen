import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { PrivateRoute, AdminRoute, PublicOnlyRoute } from './components/RouteGuards';
import PageTransition from './components/PageTransition';

// Layouts & globals
import Navbar from './components/Navbar';
import SystemStatusBanner from './components/SystemStatusBanner';
import FloatingCart from './components/FloatingCart';
import MobileBottomNav from './components/MobileBottomNav';
import AdminLayout from './components/AdminLayout';
import NotificationHandler from './components/NotificationHandler';
import PushNotificationHandler from './components/PushNotificationHandler';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Public pages
import Home from './pages/Home';
import Menu from './pages/Menu';
import Leaderboard from './pages/Leaderboard';
import Login from './pages/Login';
import Register from './pages/Register';

// Private (user) pages
import Cart from './pages/Cart';
import OrderHistory from './pages/OrderHistory';
import OrderDetail from './pages/OrderDetail';
import Profile from './pages/Profile';

// Admin pages
import AdminDashboard from './pages/AdminDashboard';
import AdminProducts from './pages/AdminProducts';
import AdminAddFood from './pages/AdminAddFood';
import AdminOrders from './pages/AdminOrders';

// Layout wrapper that hides Navbar/FAB on /admin routes
const AppShell = ({ children }) => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <>
      {!isAdmin && <Navbar />}
      {!isAdmin && <SystemStatusBanner />}
      <main className={isAdmin ? '' : 'pb-20 md:pb-0'}>
        <PageTransition>
          {children}
        </PageTransition>
      </main>
      {!isAdmin && <FloatingCart />}
      {!isAdmin && <MobileBottomNav />}
    </>
  );
};

function App() {
  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      <ToastContainer stacked position="top-right" />
      <NotificationHandler />
      <PushNotificationHandler />
      <AppShell>
        <Routes>
          {/* ── Public Routes ─────────────────────── */}
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<Menu />} />
          <Route path="/leaderboard" element={<Leaderboard />} />

          {/* Redirect already-logged-in users away from auth pages */}
          <Route path="/login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
          <Route path="/register" element={<PublicOnlyRoute><Register /></PublicOnlyRoute>} />

          {/* ── Private (user) Routes ─────────────── */}
          <Route path="/cart" element={<PrivateRoute><Cart /></PrivateRoute>} />
          <Route path="/orders" element={<PrivateRoute><OrderHistory /></PrivateRoute>} />
          <Route path="/orders/:id" element={<PrivateRoute><OrderDetail /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />

          {/* ── Admin Routes ──────────────────────── */}
          <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/add" element={<AdminAddFood />} />
            <Route path="orders" element={<AdminOrders />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </div>
  );
}

export default App;
