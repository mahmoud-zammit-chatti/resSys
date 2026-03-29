import { Link } from 'react-router-dom';
import { Zap, Shield, MapPin, Car, ChevronRight, ArrowRight, Battery, Clock } from 'lucide-react';
import { Button } from '../../components/Components';
import './Landing.css';

export default function Landing() {
  return (
    <div className="landing">
      {/* Background */}
      <div className="landing-bg">
        <div className="landing-bg-gradient" />
        <div className="landing-bg-grid" />
        <div className="landing-orb landing-orb-1" />
        <div className="landing-orb landing-orb-2" />
        <div className="landing-orb landing-orb-3" />
      </div>

      {/* Header */}
      <header className="landing-header">
        <div className="landing-header-logo">
          <div className="landing-logo-icon"><Zap size={22} /></div>
          <span className="logo-text">Volt<span className="logo-accent">Book</span></span>
        </div>
        <div className="landing-header-actions">
          <Link to="/login"><Button variant="ghost" size="sm">Sign in</Button></Link>
          <Link to="/register"><Button variant="primary" size="sm">Get Started</Button></Link>
        </div>
      </header>

      {/* Hero */}
      <section className="landing-hero">
        <div className="hero-content animate-fade-in-up">
          <div className="hero-badge">
            <Zap size={14} />
            <span>Next-Gen EV Charging Platform</span>
          </div>
          <h1 className="hero-title">
            Charge Your <span className="hero-gradient">Tesla</span>
            <br />With Confidence
          </h1>
          <p className="hero-subtitle">
            Find, reserve, and manage EV charging stations across Tunisia.
            Premium experience designed for Tesla drivers.
          </p>
          <div className="hero-actions">
            <Link to="/register">
              <Button variant="primary" size="lg" iconRight>
                Start Charging <ArrowRight size={18} />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="secondary" size="lg">Sign In</Button>
            </Link>
          </div>
        </div>

        <div className="hero-visual animate-fade-in">
          <div className="hero-card-stack">
            <div className="hero-mock-card hero-mock-1">
              <div className="mock-header">
                <Battery size={18} />
                <span>Station Available</span>
              </div>
              <div className="mock-stat">4 Ports</div>
              <div className="mock-badge mock-badge-green">Ready</div>
            </div>
            <div className="hero-mock-card hero-mock-2">
              <div className="mock-header">
                <MapPin size={18} />
                <span>Tunis City Center</span>
              </div>
              <div className="mock-stat">2.4 km</div>
              <div className="mock-badge mock-badge-blue">Navigate</div>
            </div>
            <div className="hero-mock-card hero-mock-3">
              <div className="mock-header">
                <Clock size={18} />
                <span>Fast Charge</span>
              </div>
              <div className="mock-stat">~30 min</div>
              <div className="mock-badge mock-badge-cyan">Supercharger</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="landing-features">
        <div className="features-grid">
          <div className="feature-card animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <div className="feature-icon"><MapPin size={24} /></div>
            <h3>Smart Station Finder</h3>
            <p>Locate nearby charging stations with real-time availability across Tunisia.</p>
          </div>
          <div className="feature-card animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <div className="feature-icon"><Car size={24} /></div>
            <h3>Vehicle Management</h3>
            <p>Register and verify your Tesla with secure document verification.</p>
          </div>
          <div className="feature-card animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <div className="feature-icon"><Shield size={24} /></div>
            <h3>Verified & Secure</h3>
            <p>Two-factor verification ensures only authorized vehicles access charging.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <span>© 2026 VoltBook — Premium EV Charging for Tunisia</span>
      </footer>
    </div>
  );
}
