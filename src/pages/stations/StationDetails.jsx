import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../api/api';
import { useToast } from '../../contexts/ToastContext';
import { Card, Badge, Button, Modal, EmptyState, PageLoader } from '../../components/Components';
import { ArrowLeft, MapPin, Zap, Trash2, Plug } from 'lucide-react';
import { formatDate, formatDateTime } from '../../utils/helpers';
import './Stations.css';

export default function StationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    api.getStationPorts(id).then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.deleteStation(id);
      toast.success('Station deleted');
      navigate('/stations');
    } catch (e) {
      toast.error('Failed to delete station');
    }
    setDeleting(false);
  };

  if (loading) return <PageLoader message="Loading station details..." />;
  if (!data) return <div style={{ textAlign: 'center', padding: 'var(--space-16)', color: 'var(--color-text-tertiary)' }}>Station not found</div>;

  const station = data;
  const ports = data.ports || data.allPorts || [];
  const available = ports.filter(p => p.status === 'AVAILABLE').length;
  const reserved = ports.filter(p => p.status === 'RESERVED').length;
  const outOfService = ports.filter(p => p.status === 'OUT_OF_SERVICE').length;

  return (
    <div className="station-details animate-fade-in">
      <button className="station-details-back" onClick={() => navigate('/stations')}>
        <ArrowLeft size={16} /> Back to Stations
      </button>

      {/* Station Info */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 'var(--space-6)', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
            <div style={{ width: '52px', height: '52px', borderRadius: 'var(--radius-xl)', background: 'var(--color-accent-dim)', color: 'var(--color-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={24} />
            </div>
            <div>
              <h2 style={{ fontSize: 'var(--font-xl)', fontWeight: 'var(--weight-bold)' }}>{station.stationName}</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--color-text-tertiary)', fontSize: 'var(--font-sm)', marginTop: '4px' }}>
                <MapPin size={14} /> {station.cityName}, {station.townName}
              </div>
            </div>
          </div>
          {isAdmin && (
            <Button variant="destructive" size="sm" icon={Trash2} onClick={() => setDeleteModal(true)}>
              Delete Station
            </Button>
          )}
        </div>

        <div className="station-info-grid">
          <div className="station-info-item">
            <span className="station-info-label">City</span>
            <span className="station-info-value">{station.cityName}</span>
          </div>
          <div className="station-info-item">
            <span className="station-info-label">Town</span>
            <span className="station-info-value">{station.townName}</span>
          </div>
          <div className="station-info-item">
            <span className="station-info-label">Added</span>
            <span className="station-info-value">{formatDateTime(station.createdAt)}</span>
          </div>
          <div className="station-info-item">
            <span className="station-info-label">Total Ports</span>
            <span className="station-info-value">{ports.length}</span>
          </div>
        </div>
      </Card>

      {/* Port Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-4)' }}>
        <Card className="stat-card" hover>
          <div className="stat-card-icon" style={{ color: 'var(--color-success)', background: 'var(--color-success-dim)' }}><Plug size={20} /></div>
          <div className="stat-card-content">
            <span className="stat-card-value">{available}</span>
            <span className="stat-card-label">Available</span>
          </div>
        </Card>
        <Card className="stat-card" hover>
          <div className="stat-card-icon" style={{ color: 'var(--color-info)', background: 'var(--color-info-dim)' }}><Plug size={20} /></div>
          <div className="stat-card-content">
            <span className="stat-card-value">{reserved}</span>
            <span className="stat-card-label">Reserved</span>
          </div>
        </Card>
        <Card className="stat-card" hover>
          <div className="stat-card-icon" style={{ color: 'var(--color-danger)', background: 'var(--color-danger-dim)' }}><Plug size={20} /></div>
          <div className="stat-card-content">
            <span className="stat-card-value">{outOfService}</span>
            <span className="stat-card-label">Out of Service</span>
          </div>
        </Card>
      </div>

      {/* Ports */}
      <div>
        <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 'var(--weight-semibold)', marginBottom: 'var(--space-4)' }}>
          Charging Ports
        </h3>
        {ports.length === 0 ? (
          <EmptyState icon={Plug} title="No ports available" description="This station has no charging ports configured" />
        ) : (
          <div className="ports-grid">
            {ports.map(port => (
              <Card key={port.id} className="port-card" hover>
                <div className="port-card-header">
                  <span className="port-card-name">{port.name}</span>
                  <Badge status={port.status} size="sm" />
                </div>
                <span className="port-card-id">ID: {port.accessIdentifier}</span>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Delete Modal */}
      <Modal
        open={deleteModal}
        onClose={() => setDeleteModal(false)}
        title="Delete Station"
        destructive
        actions={
          <>
            <Button variant="secondary" onClick={() => setDeleteModal(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} loading={deleting}>Delete Station</Button>
          </>
        }
      >
        <p style={{ color: 'var(--color-text-secondary)' }}>
          Are you sure you want to delete <strong>{station.stationName}</strong>?
          This will also remove all associated ports. This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
