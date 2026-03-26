import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../api/api';
import { Card, StatCard, Badge, Button, Skeleton, SkeletonCard } from '../../components/Components';
import { Car, MapPin, CheckCircle, AlertTriangle, Shield, ArrowRight, Plus, Clock, Activity, Zap } from 'lucide-react';
import { formatDateTime, getRelativeTime } from '../../utils/helpers';
import './Dashboard.css';

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [cars, setCars] = useState([]);
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [carsData, stationsData] = await Promise.all([
          api.getMyCars(),
          api.getStations()
        ]);
        setCars(carsData);
        setStations(stationsData);
      } catch (e) {}
      setLoading(false);
    };
    load();
  }, []);

  const verifiedCars = cars.filter(c => c.status === 'VERIFIED').length;
  const blockedCars = cars.filter(c => c.status === 'BLOCKED').length;
  const unverifiedCars = cars.filter(c => c.status === 'UNVERIFIED').length;

  const activityItems = [];
  
  if (user) {
    activityItems.push({
      icon: Activity,
      text: 'Account session active',
      time: 'just now',
      accent: 'var(--color-success)',
      timestamp: Date.now()
    });
  }

  cars.forEach(car => {
    let text = `Vehicle ${car.plateNumber} verification pending`;
    let icon = Car;
    let accent = 'var(--color-warning)';

    if (car.status === 'VERIFIED') {
      text = `Vehicle ${car.plateNumber} verified successfully`;
      icon = CheckCircle;
      accent = 'var(--color-success)';
    } else if (car.status === 'BLOCKED') {
      text = `Vehicle ${car.plateNumber} has been blocked`;
      icon = AlertTriangle;
      accent = 'var(--color-danger)';
    }

    activityItems.push({
      icon,
      text,
      time: getRelativeTime(car.registrationDate),
      accent,
      timestamp: new Date(car.registrationDate).getTime()
    });
  });

  if (isAdmin) {
    stations.forEach(station => {
      activityItems.push({
        icon: MapPin,
        text: `Station added: ${station.stationName}`,
        time: getRelativeTime(station.createdAt),
        accent: 'var(--color-accent)',
        timestamp: new Date(station.createdAt).getTime()
      });
    });
  }

  activityItems.sort((a, b) => b.timestamp - a.timestamp);
  const recentActivities = activityItems.slice(0, 5);

  if (loading) {
    return (
      <div className="dashboard">
        <div className="dashboard-welcome"><Skeleton width="50%" height={32} /></div>
        <div className="dashboard-stats">
          {[1,2,3,4].map(i => <SkeletonCard key={i} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard animate-fade-in">
      {/* Welcome */}
      <div className="dashboard-welcome">
        <div>
          <h2>Welcome back, {user?.fullName || 'Driver'}</h2>
          <p>Here's your charging control center overview</p>
        </div>
        <Button onClick={() => navigate('/cars/add')} icon={Plus}>Add Vehicle</Button>
      </div>

      {/* KPI Stats */}
      <div className="dashboard-stats">
        <StatCard icon={Car} label="Total Vehicles" value={cars.length} accent="var(--color-accent)" />
        <StatCard icon={CheckCircle} label="Verified" value={verifiedCars} accent="var(--color-success)" />
        <StatCard icon={AlertTriangle} label="Blocked" value={blockedCars} accent="var(--color-danger)" />
        <StatCard icon={MapPin} label="Stations" value={stations.length} accent="var(--color-info)" />
      </div>

      {/* Admin Section */}
      {isAdmin && (
        <Card className="admin-banner" glass>
          <div className="admin-banner-content">
            <div className="admin-banner-icon"><Shield size={24} /></div>
            <div>
              <h3>Administrator Access</h3>
              <p>You have full station management privileges</p>
            </div>
          </div>
          <div className="admin-banner-actions">
            <Button variant="primary" size="sm" onClick={() => navigate('/stations/add')} icon={Plus}>Add Station</Button>
          </div>
        </Card>
      )}

      <div className="dashboard-grid">
        {/* Quick Actions */}
        <Card className="dashboard-section">
          <h3 className="section-title">Quick Actions</h3>
          <div className="quick-actions">
            <button className="quick-action" onClick={() => navigate('/cars')}>
              <div className="quick-action-icon" style={{ background: 'var(--color-accent-dim)', color: 'var(--color-accent)' }}><Car size={20} /></div>
              <span>My Cars</span>
              <ArrowRight size={16} className="quick-action-arrow" />
            </button>
            <button className="quick-action" onClick={() => navigate('/stations')}>
              <div className="quick-action-icon" style={{ background: 'var(--color-success-dim)', color: 'var(--color-success)' }}><MapPin size={20} /></div>
              <span>Find Station</span>
              <ArrowRight size={16} className="quick-action-arrow" />
            </button>
            <button className="quick-action" onClick={() => navigate('/cars/add')}>
              <div className="quick-action-icon" style={{ background: 'var(--color-info-dim)', color: 'var(--color-info)' }}><Plus size={20} /></div>
              <span>Add Vehicle</span>
              <ArrowRight size={16} className="quick-action-arrow" />
            </button>
          </div>
        </Card>

        {/* Recent Activity */}
        <Card className="dashboard-section">
          <h3 className="section-title">Recent Activity</h3>
          <div className="activity-timeline">
            {recentActivities.length === 0 ? (
              <div style={{ color: 'var(--color-text-tertiary)', padding: 'var(--space-4) 0', textAlign: 'center' }}>No recent activity</div>
            ) : (
              recentActivities.map((item, i) => (
                <div key={i} className="activity-item animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
                  <div className="activity-dot" style={{ background: item.accent }} />
                  <div className="activity-content">
                    <span className="activity-text">{item.text}</span>
                    <span className="activity-time">{item.time}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Vehicles Overview */}
        <Card className="dashboard-section dashboard-cars-section">
          <div className="section-header">
            <h3 className="section-title">My Vehicles</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/cars')}>View All</Button>
          </div>
          {cars.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--color-text-tertiary)' }}>
              <Car size={32} style={{ marginBottom: 'var(--space-3)', opacity: 0.5 }} />
              <p>No vehicles registered yet</p>
            </div>
          ) : (
            <div className="car-list-mini">
              {cars.slice(0, 3).map(car => (
                <div key={car.id || car.carId || car.plateNumber} className="car-list-item" onClick={() => navigate(`/cars/${car.id || car.carId}`)}>
                  <div className="car-list-info">
                    <span className="car-plate">{car.plateNumber}</span>
                    <span className="car-date">{formatDateTime(car.registrationDate)}</span>
                  </div>
                  <Badge status={car.status} size="sm" />
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Stations Overview */}
        <Card className="dashboard-section">
          <div className="section-header">
            <h3 className="section-title">Nearby Stations</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/stations')}>View All</Button>
          </div>
          <div className="station-list-mini">
            {stations.slice(0, 3).map(station => (
              <div key={station.stationId} className="station-list-item" onClick={() => navigate(`/stations/${station.stationId}`)}>
                <div className="station-list-icon"><Zap size={16} /></div>
                <div className="station-list-info">
                  <span className="station-name">{station.stationName}</span>
                  <span className="station-location">{station.cityName}, {station.townName}</span>
                </div>
                <ArrowRight size={16} className="station-arrow" />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
