import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../api/api';
import { useToast } from '../../contexts/ToastContext';
import { Card, Button, Badge, Modal } from '../../components/Components';
import { UserCircle, Mail, Shield, LogOut, Zap } from 'lucide-react';
import './Profile.css';

export default function Profile() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [logoutModal, setLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    api.getMe().then(e => setEmail(e)).catch(() => {});
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    toast.info('Logged out successfully');
    navigate('/login');
  };

  return (
    <div className="profile-page animate-fade-in">
      <h2>My Profile</h2>

      <Card className="profile-card">
        <div className="profile-info">
          <div className="profile-avatar-large">
            {(user?.fullName || user?.email || 'U').charAt(0).toUpperCase()}
          </div>
          <div className="profile-details">
            <h3>{user?.fullName || 'User'}</h3>
            <span className="profile-email">{email || user?.email}</span>
            <div className="profile-badges">
              <Badge status={user?.status || 'ACTIVE'} size="sm" />
              {isAdmin && (
                <span className="profile-admin-badge"><Shield size={12} /> Admin</span>
              )}
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <div className="profile-section">
          <h4>Account Information</h4>
          <div className="profile-row">
            <span className="profile-row-label"><Mail size={16} /> Email</span>
            <span className="profile-row-value">{email || user?.email}</span>
          </div>
          <div className="profile-row">
            <span className="profile-row-label"><Shield size={16} /> Role</span>
            <span className="profile-row-value">{user?.role || 'USER'}</span>
          </div>
          <div className="profile-row">
            <span className="profile-row-label"><Zap size={16} /> Status</span>
            <Badge status={user?.status || 'ACTIVE'} size="sm" />
          </div>
        </div>
      </Card>

      <Button variant="destructive" icon={LogOut} onClick={() => setLogoutModal(true)} fullWidth size="lg">
        Log Out
      </Button>

      <Modal
        open={logoutModal}
        onClose={() => setLogoutModal(false)}
        title="Log Out"
        actions={
          <>
            <Button variant="secondary" onClick={() => setLogoutModal(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleLogout} loading={loggingOut}>Log Out</Button>
          </>
        }
      >
        <p style={{ color: 'var(--color-text-secondary)' }}>Are you sure you want to log out?</p>
      </Modal>
    </div>
  );
}
