import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../api/api';
import { Card, SearchBar, MapShell, EmptyState, Badge, Button, SkeletonCard } from '../../components/Components';
import { MapPin, Zap, ChevronRight, Plus } from 'lucide-react';
import { formatDate } from '../../utils/helpers';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './Stations.css';

// Fix Leaflet's default icon path issues with bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export default function StationsList() {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [stationRadius] = useState(() => Number(localStorage.getItem('evcharge_radius')) || 20);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [locationLoaded, setLocationLoaded] = useState(false);
  const [viewMode, setViewMode] = useState('near-me');

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
          setLocationLoaded(true);
        },
        (error) => {
          console.error("Error getting location:", error);
          setViewMode('all');
          setLocationLoaded(true); // Proceed with fallback
        },
        { timeout: 5000 }
      );
    } else {
      setViewMode('all');
      setLocationLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!locationLoaded) return;
    
    setLoading(true);
    setStations([]); // Force clear previous state so it doesn't leak into the new tab
    
    if (viewMode === 'near-me' && userLocation) {
      const requestParams = {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        radius: stationRadius,
        availableOnly: availableOnly
      };

      if (availableOnly) {
        requestParams.startTime = new Date().toISOString();
        requestParams.duration = 'PT1H';
      }
      
      api.getStationNearMe(requestParams)
      .then(data => { setStations(data || []); setLoading(false); })
      .catch((e) => {
        console.error(e);
        setLoading(false);
      });
    } else {
      api.getStations()
        .then(data => { setStations(data || []); setLoading(false); })
        .catch(() => setLoading(false));
    }
  }, [userLocation, locationLoaded, stationRadius, availableOnly, viewMode]);

  const filtered = stations.filter(s => {
    const sName = s.stationName || '';
    const cName = s.cityName || '';
    const tName = s.townName || '';
    const searchLower = search.toLowerCase();
    return sName.toLowerCase().includes(searchLower) ||
           cName.toLowerCase().includes(searchLower) ||
           tName.toLowerCase().includes(searchLower);
  });

  if (loading) {
    return (
      <div className="stations-page">
        <div className="stations-header"><h2>Charging Stations</h2></div>
        <div className="stations-layout">
          <div className="stations-list">{[1,2,3].map(i => <SkeletonCard key={i} />)}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="stations-page animate-fade-in">
      <div className="stations-header">
        <div>
          <h2>Charging Stations</h2>
          <p>{stations.length} station{stations.length !== 1 ? 's' : ''} available</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '0.25rem', background: 'var(--color-surface)', padding: '0.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
            <button 
               onClick={() => setViewMode('near-me')}
               disabled={!userLocation && locationLoaded}
               style={{ 
                 padding: '0.4rem 0.8rem', 
                 border: 'none', 
                 background: viewMode === 'near-me' ? 'var(--color-primary)' : 'transparent',
                 color: viewMode === 'near-me' ? '#fff' : 'var(--color-text)',
                 borderRadius: 'var(--radius-sm)',
                 cursor: (!userLocation && locationLoaded) ? 'not-allowed' : 'pointer',
                 fontSize: '0.85rem',
                 fontWeight: viewMode === 'near-me' ? 600 : 500,
                 transition: 'all 0.2s ease'
               }}
            >
              Near Me
            </button>
            <button 
               onClick={() => setViewMode('all')}
               style={{ 
                 padding: '0.4rem 0.8rem', 
                 border: 'none', 
                 background: viewMode === 'all' ? 'var(--color-primary)' : 'transparent',
                 color: viewMode === 'all' ? '#fff' : 'var(--color-text)',
                 borderRadius: 'var(--radius-sm)',
                 cursor: 'pointer',
                 fontSize: '0.85rem',
                 fontWeight: viewMode === 'all' ? 600 : 500,
                 transition: 'all 0.2s ease'
               }}
            >
              All Stations
            </button>
          </div>
          {isAdmin && (
            <Button onClick={() => navigate('/stations/add')} icon={Plus}>Add Station</Button>
          )}
        </div>
      </div>

      <div className="stations-layout">
        <div className="stations-list-panel">
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div style={{ flex: 1, marginBottom: 0 }}>
              <SearchBar value={search} onChange={setSearch} placeholder="Search stations by name or city..." />
            </div>
            {userLocation && viewMode === 'near-me' && (
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', whiteSpace: 'nowrap', fontSize: '0.9rem', color: 'var(--color-text)', padding: '0.5rem 1rem', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', height: '42px' }}>
                <input 
                  type="checkbox" 
                  checked={availableOnly} 
                  onChange={(e) => setAvailableOnly(e.target.checked)} 
                  style={{ accentColor: 'var(--color-primary)', width: '16px', height: '16px', cursor: 'pointer' }}
                />
                Available Only
              </label>
            )}
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={MapPin}
              title="No stations found"
              description={search ? 'Try a different search term' : 'No charging stations available'}
            />
          ) : (
            <div className="stations-list">
              {filtered.map((station, i) => (
                <Card key={station.stationId} className="station-card" hover onClick={() => navigate(`/stations/${station.stationId}`)} style={{ animationDelay: `${i * 0.05}s` }}>
                  <div className="station-card-top">
                    <div className="station-card-icon"><Zap size={18} /></div>
                    <ChevronRight size={16} className="station-card-arrow" />
                  </div>
                  <h4 className="station-card-name">{station.stationName}</h4>
                  <div className="station-card-location">
                    <MapPin size={14} />
                    <span>
                      {station.distance !== undefined 
                        ? `${station.distance.toFixed(1)} km away` 
                        : `${station.cityName || ''}, ${station.townName || ''}`.replace(/^, |,$| , /g, '')}
                    </span>
                  </div>
                  <div className="station-card-date">
                    {station.allPorts ? (
                      <span style={{ color: station.availablePortsForSLot?.length > 0 ? 'var(--color-success)' : 'inherit', fontWeight: station.availablePortsForSLot?.length > 0 ? 600 : 400 }}>
                        {station.availablePortsForSLot?.length || 0} / {station.allPorts?.length || 0} Ports Available
                      </span>
                    ) : (
                      station.createdAt && `Added ${formatDate(station.createdAt)}`
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="stations-map-panel">
          <MapContainer center={[35.8, 10.2]} zoom={6} scrollWheelZoom={true} className="leaflet-map-container">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
            {filtered.filter(s => s.latitude && s.longitude).map(station => (
              <Marker key={station.stationId} position={[station.latitude, station.longitude]}>
                <Popup className="station-popup">
                  <div className="station-popup-content">
                    <strong>{station.stationName}</strong>
                    <span>
                      {station.distance !== undefined 
                        ? `${station.distance.toFixed(1)} km away` 
                        : `${station.cityName || ''}, ${station.townName || ''}`.replace(/^, |,$| , /g, '')}
                    </span>
                    <Button size="sm" onClick={() => navigate(`/stations/${station.stationId}`)} style={{ marginTop: '8px', padding: '4px 8px', fontSize: '10px' }}>
                      View Details
                    </Button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
}
