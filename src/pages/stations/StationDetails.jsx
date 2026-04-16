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
  
  const [cars, setCars] = useState([]);
  const [bookingPort, setBookingPort] = useState(null);
  const [bookingFormData, setBookingFormData] = useState({
    carId: '',
    duration: 1,
    contactNumber: '',
    startDate: new Date().toISOString().split('T')[0],
    startTimeHour: new Date().getHours()
  });
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [pendingReservationId, setPendingReservationId] = useState(null);
  const [otpCode, setOtpCode] = useState('');
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    api.getStationPorts(id).then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false));
    api.getMyCars().then(c => setCars(c)).catch(() => {});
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

  const handleOpenBooking = (port) => {
    setBookingPort(port);
    setBookingFormData(prev => ({ 
      ...prev, 
      carId: cars[0]?.carId || '', 
      startDate: new Date().toISOString().split('T')[0], 
      startTimeHour: new Date().getHours() 
    }));
  };

  const handleBookingSubmit = async () => {
    if (!bookingFormData.carId || !bookingFormData.contactNumber) {
      toast.error('Please fill in all required fields');
      return;
    }
    setBookingSubmitting(true);
    try {
      const response = await api.addReservation({
        portId: bookingPort.id,
        ...bookingFormData
      });
      setPendingReservationId(response.reservationId);
      setBookingPort(null);
      setConfirmModalOpen(true);
    } catch (e) {
      toast.error(e.message || 'Failed to submit reservation');
    }
    setBookingSubmitting(false);
  };

  const handleConfirmOtp = async () => {
    if (otpCode.length !== 6) {
      toast.error('Please enter a valid 6-digit code');
      return;
    }
    setConfirming(true);
    try {
      await api.confirmReservation(pendingReservationId, { code: otpCode });
      toast.success('Reservation confirmed successfully!');
      setConfirmModalOpen(false);
      setOtpCode('');
      navigate('/reservations');
    } catch (e) {
      toast.error(e.message || 'Confirmation failed');
    }
    setConfirming(false);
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
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--space-4)' }}>
                  <span className="port-card-id">ID: {port.accessIdentifier}</span>
                  {port.status === 'AVAILABLE' && (
                    <Button variant="primary" size="sm" onClick={() => handleOpenBooking(port)}>
                      Reserve
                    </Button>
                  )}
                </div>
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

      {/* Booking Modal */}
      <Modal
        open={!!bookingPort}
        onClose={() => setBookingPort(null)}
        title={`Reserve Port ${bookingPort?.name}`}
        actions={
          <>
            <Button variant="secondary" onClick={() => setBookingPort(null)}>Cancel</Button>
            <Button variant="primary" onClick={handleBookingSubmit} loading={bookingSubmitting}>Book Port</Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="input-group">
            <label className="input-label">Select Vehicle</label>
            <select 
              className="input-field"
              value={bookingFormData.carId}
              onChange={(e) => setBookingFormData({...bookingFormData, carId: e.target.value})}
            >
              <option value="">Select a car</option>
              {cars.map(c => <option key={c.carId} value={c.carId}>{c.plateNumber}</option>)}
            </select>
          </div>
          <div className="input-group">
            <label className="input-label">Contact Number</label>
            <input 
              type="text"
              className="input-field" 
              placeholder="Your phone number"
              value={bookingFormData.contactNumber}
              onChange={(e) => setBookingFormData({...bookingFormData, contactNumber: e.target.value})}
            />
          </div>
          <div className="input-group">
            <label className="input-label">Date</label>
            <input 
              type="date"
              className="input-field" 
              value={bookingFormData.startDate}
              onChange={(e) => setBookingFormData({...bookingFormData, startDate: e.target.value})}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <div className="input-group">
              <label className="input-label">Start Time (Hour)</label>
              <input 
                type="number"
                min="0"
                max="23"
                className="input-field" 
                value={bookingFormData.startTimeHour}
                onChange={(e) => setBookingFormData({...bookingFormData, startTimeHour: parseInt(e.target.value)})}
              />
            </div>
            <div className="input-group">
              <label className="input-label">Duration (Hours)</label>
              <input 
                type="number"
                min="1"
                className="input-field" 
                value={bookingFormData.duration}
                onChange={(e) => setBookingFormData({...bookingFormData, duration: parseInt(e.target.value)})}
              />
            </div>
          </div>
        </div>
      </Modal>

      {/* Confirm OTP Modal */}
      <Modal
        open={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        title={`Confirm Reservation`}
        actions={
          <>
            <Button variant="secondary" onClick={() => setConfirmModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleConfirmOtp} loading={confirming}>Verify & Confirm</Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            Your reservation is pending. Enter the 6-digit confirmation code you received to confirm.
          </p>
          <div className="input-group">
            <label className="input-label">Confirmation Code</label>
            <input 
              type="text"
              className="input-field" 
              placeholder="000000"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              autoFocus
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
