import { Outlet } from 'react-router-dom';
import { Zap } from 'lucide-react';
import './AuthLayout.css';

export default function AuthLayout() {
  return (
    <div className="auth-layout">
      <div className="auth-bg">
        <div className="auth-bg-gradient" />
        <div className="auth-bg-grid" />
        <div className="auth-bg-orb auth-bg-orb-1" />
        <div className="auth-bg-orb auth-bg-orb-2" />
      </div>
      <div className="auth-container animate-fade-in-up">
        <div className="auth-logo">
          <div className="auth-logo-icon"><Zap size={28} /></div>
          <span className="auth-logo-text">EV<span className="auth-logo-accent">Charge</span></span>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
