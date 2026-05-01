import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { ToastContainer } from './components/Components';

// Layouts
import AppShell from './layouts/AppShell';
import AuthLayout from './layouts/AuthLayout';

// Auth Pages
import Landing from './pages/auth/Landing';
import Register from './pages/auth/Register';
import RegisterResult from './pages/auth/RegisterResult';
import Login from './pages/auth/Login';
import VerifyEmail from './pages/auth/VerifyEmail';
import VerifyPhone from './pages/auth/VerifyPhone';

// App Pages
import Dashboard from './pages/dashboard/Dashboard';
import MyCars from './pages/cars/MyCars';
import AddCar from './pages/cars/AddCar';
import CarDetails from './pages/cars/CarDetails';
import StationsList from './pages/stations/StationsList';
import StationDetails from './pages/stations/StationDetails';
import AddStation from './pages/stations/AddStation';
import Profile from './pages/profile/Profile';
import ReservationsList from './pages/reservations/ReservationsList';
import ReservationDetails from './pages/reservations/ReservationDetails';

// State Pages
import { NotFound, ComingSoon } from './pages/states/StatePages';
import './pages/states/StatePages.css';

// Styles
import './styles/tokens.css';
import './styles/global.css';

/* ── Route Guards ── */
function PublicRoute() {
  const { isAuthenticated, isActive } = useAuth();
  if (isAuthenticated && isActive) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
}

function ActiveRoute() {
  const { isAuthenticated, isActive, needsPhoneVerification } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (needsPhoneVerification) return <Navigate to="/verify-phone" replace />;
  return <Outlet />;
}

function AdminRoute() {
  const { isAuthenticated, isActive, isAdmin } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isActive) return <Navigate to="/verify-phone" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}

function PhoneVerifyRoute() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <ToastContainer />
          <Routes>
            {/* Public/Auth Routes */}
            <Route path="/" element={<Landing />} />

            <Route element={<PublicRoute />}>
              <Route element={<AuthLayout />}>
                <Route path="/register" element={<Register />} />
                <Route path="/register/result" element={<RegisterResult />} />
                <Route path="/login" element={<Login />} />
                <Route path="/verify-email" element={<VerifyEmail />} />
              </Route>
            </Route>

            {/* Phone Verify (auth required, INACTIVE allowed) */}
            <Route element={<PhoneVerifyRoute />}>
              <Route element={<AuthLayout />}>
                <Route path="/verify-phone" element={<VerifyPhone />} />
              </Route>
            </Route>

            {/* Protected ACTIVE routes */}
            <Route element={<ActiveRoute />}>
              <Route element={<AppShell />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/cars" element={<MyCars />} />
                <Route path="/cars/add" element={<AddCar />} />
                <Route path="/cars/:id" element={<CarDetails />} />
                <Route path="/stations" element={<StationsList />} />
                <Route path="/stations/:id" element={<StationDetails />} />
                <Route path="/profile" element={<Profile />} />

                {/* Coming Soon */}
                <Route path="/reservations" element={<ReservationsList />} />
                <Route path="/reservations/:id" element={<ReservationDetails />} />
                <Route path="/notifications" element={<ComingSoon feature="Notifications" />} />

                {/* Admin */}
                <Route path="/stations/add" element={<AddStation />} />
              </Route>
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
