import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LayoutDashboard, Car, MapPin, Calendar, Bell, UserCircle, LogOut, Menu, X, Zap, Plus, Settings, ChevronDown, Shield } from 'lucide-react';
import './AppShell.css';

export default function AppShell() {
  const { user, isAdmin, logout } = useAuth();
  const [sideOpen, setSideOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/cars', icon: Car, label: 'My Cars' },
    { path: '/stations', icon: MapPin, label: 'Stations' },
    { path: '/reservations', icon: Calendar, label: 'Reservations', disabled: true, badge: 'Soon' },
    { path: '/notifications', icon: Bell, label: 'Notifications', disabled: true, badge: 'Soon' },
  ];

  const adminItems = [
    { path: '/stations/add', icon: Plus, label: 'Add Station' },
  ];

  const getPageTitle = () => {
    const p = location.pathname;
    if (p === '/dashboard') return 'Dashboard';
    if (p === '/cars') return 'My Cars';
    if (p === '/cars/add') return 'Add Vehicle';
    if (p.startsWith('/cars/')) return 'Vehicle Details';
    if (p === '/stations') return 'Charging Stations';
    if (p === '/stations/add') return 'Add Station';
    if (p.startsWith('/stations/')) return 'Station Details';
    if (p === '/profile') return 'Profile';
    return 'EV Charge';
  };

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className={`sidebar ${sideOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo" onClick={() => navigate('/dashboard')}>
            <div className="logo-icon"><Zap size={22} /></div>
            <span className="logo-text">EV<span className="logo-accent">Charge</span></span>
          </div>
          <button className="sidebar-close-mobile" onClick={() => setSideOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section">
            <span className="nav-section-title">Main</span>
            {navItems.map(item => (
              item.disabled ? (
                <div key={item.path} className="nav-item nav-disabled">
                  <item.icon size={20} />
                  <span>{item.label}</span>
                  {item.badge && <span className="nav-badge">{item.badge}</span>}
                </div>
              ) : (
                <NavLink key={item.path} to={item.path} className={({isActive}) => `nav-item ${isActive ? 'nav-active' : ''}`} onClick={() => setSideOpen(false)}>
                  <item.icon size={20} />
                  <span>{item.label}</span>
                </NavLink>
              )
            ))}
          </div>

          {isAdmin && (
            <div className="nav-section">
              <span className="nav-section-title">
                <Shield size={14} /> Admin
              </span>
              {adminItems.map(item => (
                <NavLink key={item.path} to={item.path} className={({isActive}) => `nav-item ${isActive ? 'nav-active' : ''}`} onClick={() => setSideOpen(false)}>
                  <item.icon size={20} />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          )}
        </nav>

        <div className="sidebar-footer">
          <NavLink to="/profile" className={({isActive}) => `nav-item ${isActive ? 'nav-active' : ''}`} onClick={() => setSideOpen(false)}>
            <UserCircle size={20} />
            <span>Profile</span>
          </NavLink>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sideOpen && <div className="sidebar-overlay" onClick={() => setSideOpen(false)} />}

      {/* Main content */}
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="topbar-menu" onClick={() => setSideOpen(true)}>
              <Menu size={22} />
            </button>
            <h1 className="topbar-title">{getPageTitle()}</h1>
          </div>
          <div className="topbar-right">
            <div className="topbar-profile" onClick={() => setProfileOpen(!profileOpen)}>
              <div className="profile-avatar">
                {(user?.fullName || user?.email || 'U').charAt(0).toUpperCase()}
              </div>
              <ChevronDown size={14} className={`profile-chevron ${profileOpen ? 'chevron-open' : ''}`} />
              {profileOpen && (
                <div className="profile-dropdown animate-fade-in-down">
                  <div className="profile-dropdown-info">
                    <span className="profile-dropdown-name">{user?.fullName || 'User'}</span>
                    <span className="profile-dropdown-email">{user?.email}</span>
                    {isAdmin && <span className="profile-dropdown-role">Administrator</span>}
                  </div>
                  <div className="profile-dropdown-divider" />
                  <button className="profile-dropdown-item" onClick={() => { navigate('/profile'); setProfileOpen(false); }}>
                    <UserCircle size={16} /> Profile
                  </button>
                  <button className="profile-dropdown-item profile-dropdown-logout" onClick={handleLogout}>
                    <LogOut size={16} /> Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="main-content">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="bottom-nav">
        {navItems.slice(0, 4).map(item => (
          item.disabled ? (
            <div key={item.path} className="bottom-nav-item bottom-nav-disabled">
              <item.icon size={20} />
              <span>{item.label}</span>
            </div>
          ) : (
            <NavLink key={item.path} to={item.path} className={({isActive}) => `bottom-nav-item ${isActive ? 'bottom-nav-active' : ''}`}>
              <item.icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          )
        ))}
        <NavLink to="/profile" className={({isActive}) => `bottom-nav-item ${isActive ? 'bottom-nav-active' : ''}`}>
          <UserCircle size={20} />
          <span>Profile</span>
        </NavLink>
      </nav>
    </div>
  );
}
