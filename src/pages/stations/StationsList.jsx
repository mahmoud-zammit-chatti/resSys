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

  useEffect(() => {
    api.getStations().then(data => { setStations(data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const filtered = stations.filter(s =>
    s.stationName.toLowerCase().includes(search.toLowerCase()) ||
    s.cityName.toLowerCase().includes(search.toLowerCase()) ||
    s.townName.toLowerCase().includes(search.toLowerCase())
  );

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
        {isAdmin && (
          <Button onClick={() => navigate('/stations/add')} icon={Plus}>Add Station</Button>
        )}
      </div>

      <div className="stations-layout">
        <div className="stations-list-panel">
          <SearchBar value={search} onChange={setSearch} placeholder="Search stations by name or city..." />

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
                    <span>{station.cityName}, {station.townName}</span>
                  </div>
                  <div className="station-card-date">Added {formatDate(station.createdAt)}</div>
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
                    <span>{station.cityName}, {station.townName}</span>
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
