import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../api/api';
import { useToast } from '../../contexts/ToastContext';
import { Card, Badge, Button, Modal, EmptyState, PageLoader, Input } from '../../components/Components';
import { ArrowLeft, MapPin, Zap, Trash2, Plug, Plus, Pencil, Clock, RefreshCw } from 'lucide-react';
import { formatDate, formatDateTime } from '../../utils/helpers';
import './Stations.css';

// Format hour integer (0–23) → "2:00 PM"
function formatHour(h) {
  if (h === undefined || h === null) return '—';
  const hour = Number(h);
  const ampm = hour < 12 ? 'AM' : 'PM';
  const display = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${display}:00 ${ampm}`;
}

export default function StationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  
  // ── Car data for booking ──
  const [cars, setCars] = useState([]);

  // ── Port CRUD state (admin) ──
  const [addPortModal, setAddPortModal] = useState(false);
  const [newPortName, setNewPortName] = useState('');
  const [addingPort, setAddingPort] = useState(false);
  const [renamePortModal, setRenamePortModal] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [renamingPort, setRenamingPort] = useState(false);
  const [deletePortModal, setDeletePortModal] = useState(null);
  const [deletingPort, setDeletingPort] = useState(false);

  // ── Booking state ──
  const [bookingPort, setBookingPort] = useState(null);
  const [bookingFormData, setBookingFormData] = useState({
    carId: '',
    duration: 'SIX_HOURS',
    contactNumber: '',
    startDate: new Date().toISOString().split('T')[0],
    startTimeHour: new Date().getHours()
  });
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  // ── Time slots state ──
  const [timeSlots, setTimeSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  
  // ── OTP Confirmation state ──
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [pendingReservationId, setPendingReservationId] = useState(null);
  const [otpCode, setOtpCode] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [resendingOtp, setResendingOtp] = useState(false);

  const loadStationData = () => {
    api.getStationPorts(id).then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => {
    loadStationData();
    api.getMyCars().then(c => setCars(c)).catch(() => {});
  }, [id]);

  // ── Load time slots when booking port/date/duration changes ──
  useEffect(() => {
    if (!bookingPort || !bookingFormData.startDate || !bookingFormData.duration) return;
    setLoadingSlots(true);
    // The port model has 'id' field from the backend entity
    const portId = bookingPort.portId || bookingPort.id;
    api.getPortTimeSlots(id, portId, bookingFormData.startDate, bookingFormData.duration)
      .then(slots => { setTimeSlots(slots || []); })
      .catch(() => setTimeSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [bookingPort, bookingFormData.startDate, bookingFormData.duration, id]);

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

  // ── Port CRUD handlers (admin) ──
  const handleAddPort = async () => {
    if (!newPortName.trim()) { toast.error('Port name is required'); return; }
    setAddingPort(true);
    try {
      await api.addPort(id, { portName: newPortName.trim() });
      toast.success('Port added successfully');
      setAddPortModal(false);
      setNewPortName('');
      loadStationData();
    } catch (e) {
      toast.error(e.message || 'Failed to add port');
    }
    setAddingPort(false);
  };

  const handleRenamePort = async () => {
    if (!renameValue.trim()) { toast.error('New name is required'); return; }
    setRenamingPort(true);
    try {
      const portId = renamePortModal.portId || renamePortModal.id;
      await api.updatePort(id, portId, { newName: renameValue.trim() });
      toast.success('Port renamed successfully');
      setRenamePortModal(null);
      setRenameValue('');
      loadStationData();
    } catch (e) {
      toast.error(e.message || 'Failed to rename port');
    }
    setRenamingPort(false);
  };

  const handleDeletePort = async () => {
    setDeletingPort(true);
    try {
      const portId = deletePortModal.portId || deletePortModal.id;
      await api.deletePort(id, portId);
      toast.success('Port deleted');
      setDeletePortModal(null);
      loadStationData();
    } catch (e) {
      toast.error(e.message || 'Failed to delete port');
    }
    setDeletingPort(false);
  };

  // ── Booking handlers ──
  const handleOpenBooking = (port) => {
    setBookingPort(port);
    setTimeSlots([]);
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
      const portId = bookingPort.portId || bookingPort.id;
      const response = await api.addReservation({
        portId,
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

  const handleResendOtp = async () => {
    setResendingOtp(true);
    try {
      await api.resendConfirmation(pendingReservationId);
      toast.success('OTP resent successfully');
    } catch (e) {
      toast.error(e.message || 'Failed to resend OTP');
    }
    setResendingOtp(false);
  };

  if (loading) return <PageLoader message="Loading station details..." />;
  if (!data) return <div style={{ textAlign: 'center', padding: 'var(--space-16)', color: 'var(--color-text-tertiary)' }}>Station not found</div>;

  // StationDetailedResponseDTO has { station: StationResponseDTO, ports: Port[] }
  // The station info could be nested or flat depending on the response structure
  const station = data.station || data;
  const ports = data.ports || data.allPorts || [];

  // Port model objects use 'status' field
  const available = ports.filter(p => (p.portStatus || p.status) === 'AVAILABLE').length;
  const reserved = ports.filter(p => (p.portStatus || p.status) === 'RESERVED').length;
  const outOfService = ports.filter(p => (p.portStatus || p.status) === 'OUT_OF_SERVICE').length;

  // Resolve port display name: model uses 'portName' or 'name'
  const getPortName = (port) => port.portName || port.name || 'Unnamed Port';
  const getPortStatus = (port) => port.portStatus || port.status || 'AVAILABLE';
  const getPortId = (port) => port.portId || port.id;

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
                <MapPin size={14} /> {station.cityName}{station.townName ? `, ${station.townName}` : ''}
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
            <span className="station-info-value">{station.townName || '—'}</span>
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
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
          <h3 style={{ fontSize: 'var(--font-lg)', fontWeight: 'var(--weight-semibold)' }}>
            Charging Ports
          </h3>
          {isAdmin && (
            <Button size="sm" icon={Plus} onClick={() => setAddPortModal(true)}>Add Port</Button>
          )}
        </div>
        {ports.length === 0 ? (
          <EmptyState icon={Plug} title="No ports available" description="This station has no charging ports configured" />
        ) : (
          <div className="ports-grid">
            {ports.map(port => (
              <Card key={getPortId(port)} className="port-card" hover>
                <div className="port-card-header">
                  <span className="port-card-name">{getPortName(port)}</span>
                  <Badge status={getPortStatus(port)} size="sm" />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--space-4)' }}>
                  <span className="port-card-id">ID: {port.accessIdentifier || '—'}</span>
                  <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                    {isAdmin && (
                      <>
                        <Button variant="ghost" size="sm" onClick={() => { setRenamePortModal(port); setRenameValue(getPortName(port)); }}>
                          <Pencil size={14} />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeletePortModal(port)}>
                          <Trash2 size={14} />
                        </Button>
                      </>
                    )}
                    {getPortStatus(port) === 'AVAILABLE' && (
                      <Button variant="primary" size="sm" onClick={() => handleOpenBooking(port)}>
                        Reserve
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Delete Station Modal */}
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

      {/* Add Port Modal (Admin) */}
      <Modal
        open={addPortModal}
        onClose={() => setAddPortModal(false)}
        title="Add New Port"
        actions={
          <>
            <Button variant="secondary" onClick={() => setAddPortModal(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAddPort} loading={addingPort}>Add Port</Button>
          </>
        }
      >
        <div className="input-group">
          <label className="input-label">Port Name</label>
          <input
            type="text"
            className="input-field"
            placeholder="e.g., P1, Port A"
            value={newPortName}
            onChange={(e) => setNewPortName(e.target.value)}
            autoFocus
          />
        </div>
      </Modal>

      {/* Rename Port Modal (Admin) */}
      <Modal
        open={!!renamePortModal}
        onClose={() => setRenamePortModal(null)}
        title={`Rename Port "${renamePortModal ? getPortName(renamePortModal) : ''}"`}
        actions={
          <>
            <Button variant="secondary" onClick={() => setRenamePortModal(null)}>Cancel</Button>
            <Button variant="primary" onClick={handleRenamePort} loading={renamingPort}>Rename</Button>
          </>
        }
      >
        <div className="input-group">
          <label className="input-label">New Port Name</label>
          <input
            type="text"
            className="input-field"
            placeholder="Enter new name"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            autoFocus
          />
        </div>
      </Modal>

      {/* Delete Port Modal (Admin) */}
      <Modal
        open={!!deletePortModal}
        onClose={() => setDeletePortModal(null)}
        title="Delete Port"
        destructive
        actions={
          <>
            <Button variant="secondary" onClick={() => setDeletePortModal(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeletePort} loading={deletingPort}>Delete Port</Button>
          </>
        }
      >
        <p style={{ color: 'var(--color-text-secondary)' }}>
          Are you sure you want to delete port <strong>{deletePortModal ? getPortName(deletePortModal) : ''}</strong>? This action cannot be undone.
        </p>
      </Modal>

      {/* Booking Modal */}
      <Modal
        open={!!bookingPort}
        onClose={() => setBookingPort(null)}
        title={`Reserve Port ${bookingPort ? getPortName(bookingPort) : ''}`}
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
              {cars.filter(c => c.status === 'VERIFIED').map(c => <option key={c.carId} value={c.carId}>{c.plateNumber}</option>)}
            </select>
          </div>
          <div className="input-group">
            <label className="input-label">Contact Number</label>
            <input 
              type="text"
              className="input-field" 
              placeholder="8 digits (e.g., 22123456)"
              maxLength={8}
              value={bookingFormData.contactNumber}
              onChange={(e) => setBookingFormData({...bookingFormData, contactNumber: e.target.value.replace(/\D/g, '')})}
            />
          </div>
          <div className="input-group">
            <label className="input-label">Date</label>
            <input 
              type="date"
              className="input-field" 
              min={new Date().toISOString().split('T')[0]}
              value={bookingFormData.startDate}
              onChange={(e) => setBookingFormData({...bookingFormData, startDate: e.target.value})}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <div className="input-group">
              <label className="input-label">Start Time</label>
              <select
                className="input-field"
                value={bookingFormData.startTimeHour}
                onChange={(e) => setBookingFormData({...bookingFormData, startTimeHour: parseInt(e.target.value)})}
              >
                {Array.from({ length: 24 }).map((_, i) => (
                  <option key={i} value={i}>{formatHour(i)}</option>
                ))}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Duration</label>
              <select
                className="input-field"
                value={bookingFormData.duration}
                onChange={(e) => setBookingFormData({...bookingFormData, duration: e.target.value})}
              >
                <option value="SIX_HOURS">6 Hours</option>
                <option value="EIGHT_HOURS">8 Hours</option>
                <option value="TWELVE_HOURS">12 Hours</option>
              </select>
            </div>
          </div>

          {/* Time Slots Visualization */}
          {loadingSlots ? (
            <div style={{ textAlign: 'center', padding: 'var(--space-4)', color: 'var(--color-text-tertiary)', fontSize: 'var(--font-sm)' }}>
              Loading available slots...
            </div>
          ) : timeSlots.length > 0 ? (
            <div style={{ marginTop: 'var(--space-2)' }}>
              <label className="input-label" style={{ marginBottom: 'var(--space-2)' }}>
                <Clock size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} />
                Available Time Slots
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                {timeSlots.map((slot, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setBookingFormData({...bookingFormData, startTimeHour: slot.startTime})}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 'var(--radius-md)',
                      border: bookingFormData.startTimeHour === slot.startTime 
                        ? '2px solid var(--color-primary)' 
                        : '1px solid var(--color-border)',
                      background: bookingFormData.startTimeHour === slot.startTime 
                        ? 'var(--color-accent-dim)' 
                        : 'var(--color-surface)',
                      color: 'var(--color-text)',
                      cursor: 'pointer',
                      fontSize: 'var(--font-sm)',
                      fontWeight: bookingFormData.startTimeHour === slot.startTime ? 600 : 400,
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {formatHour(slot.startTime)} – {formatHour(slot.endTime)}
                  </button>
                ))}
              </div>
            </div>
          ) : bookingPort && bookingFormData.startDate ? (
            <div style={{ textAlign: 'center', padding: 'var(--space-3)', color: 'var(--color-text-tertiary)', fontSize: 'var(--font-sm)', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)' }}>
              No pre-defined time slots found — you can still choose a custom start time above.
            </div>
          ) : null}
        </div>
      </Modal>

      {/* Confirm OTP Modal */}
      <Modal
        open={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        title="Confirm Reservation"
        actions={
          <>
            <Button variant="secondary" onClick={() => setConfirmModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleConfirmOtp} loading={confirming}>Verify & Confirm</Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            Your reservation is pending. Enter the 6-digit confirmation code sent to your phone.
          </p>
          <div className="input-group">
            <label className="input-label">Confirmation Code</label>
            <input 
              type="text"
              className="input-field" 
              placeholder="000000"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
              autoFocus
            />
          </div>
          <div style={{ textAlign: 'center' }}>
            <Button variant="ghost" size="sm" icon={RefreshCw} onClick={handleResendOtp} loading={resendingOtp}>
              Resend OTP
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
