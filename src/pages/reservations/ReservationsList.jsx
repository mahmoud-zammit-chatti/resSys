import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/api';
import { useToast } from '../../contexts/ToastContext';
import { Card, Badge, Button, PageLoader, EmptyState, Modal, FilterChips } from '../../components/Components';
import { Calendar, Car, Zap, Clock, XCircle, RefreshCw, Phone, ChevronRight, Eye } from 'lucide-react';
import './Reservations.css';

// Duration enum → human label
function formatDuration(dur) {
  if (!dur) return '—';
  const map = {
    SIX_HOURS: '6 Hours',
    EIGHT_HOURS: '8 Hours',
    TWELVE_HOURS: '12 Hours'
  };
  return map[dur] || dur;
}

// Format hour integer (0–23) → "2:00 PM"
function formatHour(h) {
  if (h === undefined || h === null) return '—';
  const hour = Number(h);
  const ampm = hour < 12 ? 'AM' : 'PM';
  const display = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${display}:00 ${ampm}`;
}

const STATUS_FILTERS = [
  { value: 'ALL', label: 'All' },
  { value: 'PENDING_OTP', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'CHECKED_IN', label: 'Checked In' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'NO_SHOW', label: 'No Show' },
  { value: 'EXPIRED', label: 'Expired' },
];

const CANCELLATION_REASONS = [
  { value: 'USER_CANCELLED', label: 'I want to cancel' },
  { value: 'PORT_OUT_OF_SERVICE', label: 'Port is out of service' },
  { value: 'CAR_REMOVED', label: 'Car has been removed' },
];

export default function ReservationsList() {
  const navigate = useNavigate();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [cancelReason, setCancelReason] = useState('USER_CANCELLED');
  const [cancelling, setCancelling] = useState(false);

  // ── OTP confirmation for PENDING_OTP reservations ──
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [resendingOtp, setResendingOtp] = useState(false);

  const toast = useToast();

  const loadReservations = async () => {
    setLoading(true);
    try {
      let data;
      if (statusFilter === 'ALL') {
        data = await api.getAllReservations();
      } else {
        data = await api.getReservationsByStatus(statusFilter);
      }
      setReservations(Array.isArray(data) ? data : []);
    } catch (e) {
      toast.error('Failed to load reservations');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadReservations();
  }, [statusFilter]);

  const handleCancelClick = (res) => {
    setSelectedReservation(res);
    setCancelReason('USER_CANCELLED');
    setCancelModalOpen(true);
  };

  const handleCancelConfirm = async () => {
    if (!cancelReason) {
      toast.error('Please select a cancellation reason');
      return;
    }
    setCancelling(true);
    try {
      await api.cancelReservation(selectedReservation.reservationId, cancelReason);
      toast.success('Reservation cancelled');
      setCancelModalOpen(false);
      loadReservations();
    } catch (e) {
      toast.error(e.message || 'Failed to cancel reservation');
    }
    setCancelling(false);
  };

  const handleConfirmClick = (res) => {
    setSelectedReservation(res);
    setOtpCode('');
    setConfirmModalOpen(true);
  };

  const handleConfirmOtp = async () => {
    if (otpCode.length !== 6) {
      toast.error('Please enter a valid 6-digit code');
      return;
    }
    setConfirming(true);
    try {
      await api.confirmReservation(selectedReservation.reservationId, { code: otpCode });
      toast.success('Reservation confirmed!');
      setConfirmModalOpen(false);
      setOtpCode('');
      loadReservations();
    } catch (e) {
      toast.error(e.message || 'Confirmation failed');
    }
    setConfirming(false);
  };

  const handleResendOtp = async () => {
    setResendingOtp(true);
    try {
      await api.resendConfirmation(selectedReservation.reservationId);
      toast.success('OTP resent successfully');
    } catch (e) {
      toast.error(e.message || 'Failed to resend OTP');
    }
    setResendingOtp(false);
  };

  if (loading) return <PageLoader message="Loading your reservations..." />;

  return (
    <div className="reservations-page animate-fade-in">
      <div className="reservations-header">
        <div>
          <h2>My Reservations</h2>
          <p>Manage your port bookings</p>
        </div>
        <Button variant="ghost" size="sm" icon={RefreshCw} onClick={loadReservations}>
          Refresh
        </Button>
      </div>

      {/* Status Filter Tabs */}
      <div className="reservations-filters">
        <FilterChips options={STATUS_FILTERS} value={statusFilter} onChange={setStatusFilter} />
      </div>

      {reservations.length === 0 ? (
         <EmptyState 
           icon={Calendar} 
           title={statusFilter === 'ALL' ? 'No reservations yet' : `No ${statusFilter.toLowerCase().replace('_', ' ')} reservations`}
           description={statusFilter === 'ALL' ? "You haven't booked any charging ports yet." : 'Try a different filter.'} 
         />
      ) : (
        <div className="reservations-grid">
          {reservations.map(res => (
            <Card key={res.reservationId} className="reservation-card" hover onClick={() => navigate(`/reservations/${res.reservationId}`)}>
              <div className="reservation-card-content">
                <div className="reservation-card-main">
                  <div className="reservation-card-icon">
                    <Zap size={20} />
                  </div>
                  <div className="reservation-card-info">
                    {/* Header row */}
                    <div className="reservation-card-header">
                      <h3>Booking #{res.reservationId?.substring(0, 8)}</h3>
                      <Badge status={res.status} size="sm" />
                    </div>

                    {/* Detail grid */}
                    <div className="reservation-card-details">
                      {res.startDate && (
                        <div className="reservation-detail">
                          <Calendar size={14} />
                          <span>{res.startDate}</span>
                        </div>
                      )}
                      {(res.startTime !== undefined || res.endTime !== undefined) && (
                        <div className="reservation-detail">
                          <Clock size={14} />
                          <span>{formatHour(res.startTime)} – {formatHour(res.endTime)}</span>
                        </div>
                      )}
                      {res.duration && (
                        <div className="reservation-detail">
                          <Clock size={14} />
                          <span>{formatDuration(res.duration)}</span>
                        </div>
                      )}
                      {res.contactNumber && (
                        <div className="reservation-detail">
                          <Phone size={14} />
                          <span>{res.contactNumber}</span>
                        </div>
                      )}
                      {res.carId && (
                        <div className="reservation-detail">
                          <Car size={14} />
                          <span>Car: {res.carId.substring(0, 8)}…</span>
                        </div>
                      )}
                      {res.portId && (
                        <div className="reservation-detail">
                          <Zap size={14} />
                          <span>Port: {res.portId.substring(0, 8)}…</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="reservation-card-actions" onClick={(e) => e.stopPropagation()}>
                  {res.status === 'PENDING_OTP' && (
                    <Button variant="primary" size="sm" onClick={() => handleConfirmClick(res)}>
                      Confirm
                    </Button>
                  )}
                  {(res.status === 'PENDING_OTP' || res.status === 'CONFIRMED') && (
                    <Button variant="destructive" size="sm" icon={XCircle} onClick={() => handleCancelClick(res)}>
                      Cancel
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => navigate(`/reservations/${res.reservationId}`)}>
                    <Eye size={14} />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Cancel Modal */}
      <Modal
        open={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Cancel Reservation"
        destructive
        actions={
          <>
            <Button variant="secondary" onClick={() => setCancelModalOpen(false)}>Back</Button>
            <Button variant="destructive" onClick={handleCancelConfirm} loading={cancelling}>Confirm Cancellation</Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            Are you sure you want to cancel booking <strong>#{selectedReservation?.reservationId?.substring(0, 8)}</strong>?
          </p>
          <div className="input-group">
            <label className="input-label">Reason for cancellation</label>
            <select
              className="input-field"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              autoFocus
            >
              {CANCELLATION_REASONS.map(r => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>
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
            Enter the 6-digit code sent to confirm your reservation.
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
