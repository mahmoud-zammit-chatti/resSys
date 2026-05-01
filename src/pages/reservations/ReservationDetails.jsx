import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../api/api';
import { useToast } from '../../contexts/ToastContext';
import { Card, Badge, Button, Modal, PageLoader } from '../../components/Components';
import { ArrowLeft, Calendar, Clock, Phone, Car, Zap, XCircle, RefreshCw, CheckCircle } from 'lucide-react';
import './Reservations.css';

function formatDuration(dur) {
  const map = { SIX_HOURS: '6 Hours', EIGHT_HOURS: '8 Hours', TWELVE_HOURS: '12 Hours' };
  return map[dur] || dur || '—';
}

function formatHour(h) {
  if (h === undefined || h === null) return '—';
  const hour = Number(h);
  const ampm = hour < 12 ? 'AM' : 'PM';
  const display = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${display}:00 ${ampm}`;
}

const CANCELLATION_REASONS = [
  { value: 'USER_CANCELLED', label: 'I want to cancel' },
  { value: 'PORT_OUT_OF_SERVICE', label: 'Port is out of service' },
  { value: 'CAR_REMOVED', label: 'Car has been removed' },
];

export default function ReservationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);

  // Cancel state
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('USER_CANCELLED');
  const [cancelling, setCancelling] = useState(false);

  // OTP confirm state
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [resendingOtp, setResendingOtp] = useState(false);

  const loadReservation = () => {
    setLoading(true);
    api.getReservationById(id)
      .then(data => { setReservation(data); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadReservation();
  }, [id]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await api.cancelReservation(id, cancelReason);
      toast.success('Reservation cancelled');
      setCancelModalOpen(false);
      loadReservation();
    } catch (e) {
      toast.error(e.message || 'Failed to cancel reservation');
    }
    setCancelling(false);
  };

  const handleConfirmOtp = async () => {
    if (otpCode.length !== 6) { toast.error('Enter a valid 6-digit code'); return; }
    setConfirming(true);
    try {
      await api.confirmReservation(id, { code: otpCode });
      toast.success('Reservation confirmed!');
      setConfirmModalOpen(false);
      setOtpCode('');
      loadReservation();
    } catch (e) {
      toast.error(e.message || 'Confirmation failed');
    }
    setConfirming(false);
  };

  const handleResendOtp = async () => {
    setResendingOtp(true);
    try {
      await api.resendConfirmation(id);
      toast.success('OTP resent successfully');
    } catch (e) {
      toast.error(e.message || 'Failed to resend OTP');
    }
    setResendingOtp(false);
  };

  if (loading) return <PageLoader message="Loading reservation details..." />;
  if (!reservation) return <div style={{ textAlign: 'center', padding: 'var(--space-16)', color: 'var(--color-text-tertiary)' }}>Reservation not found</div>;

  const canCancel = reservation.status === 'PENDING_OTP' || reservation.status === 'CONFIRMED';
  const canConfirm = reservation.status === 'PENDING_OTP';

  return (
    <div className="reservation-details-page animate-fade-in">
      <button className="reservation-details-back" onClick={() => navigate('/reservations')}>
        <ArrowLeft size={16} /> Back to Reservations
      </button>

      {/* Header Card */}
      <Card>
        <div className="reservation-detail-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
            <div style={{ width: '52px', height: '52px', borderRadius: 'var(--radius-xl)', background: 'var(--color-accent-dim)', color: 'var(--color-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={24} />
            </div>
            <div>
              <h2 style={{ fontSize: 'var(--font-xl)', fontWeight: 'var(--weight-bold)' }}>
                Booking #{reservation.reservationId?.substring(0, 8)}
              </h2>
              <div style={{ marginTop: '4px' }}>
                <Badge status={reservation.status} size="md" />
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Details Card */}
      <Card>
        <h3 style={{ fontSize: 'var(--font-md)', fontWeight: 'var(--weight-semibold)', marginBottom: 'var(--space-4)' }}>
          Booking Details
        </h3>
        <div className="reservation-info-grid">
          <div className="reservation-info-row">
            <span className="reservation-info-label"><Calendar size={16} /> Date</span>
            <span className="reservation-info-value">{reservation.startDate || '—'}</span>
          </div>
          <div className="reservation-info-row">
            <span className="reservation-info-label"><Clock size={16} /> Time Window</span>
            <span className="reservation-info-value">{formatHour(reservation.startTime)} – {formatHour(reservation.endTime)}</span>
          </div>
          <div className="reservation-info-row">
            <span className="reservation-info-label"><Clock size={16} /> Duration</span>
            <span className="reservation-info-value">{formatDuration(reservation.duration)}</span>
          </div>
          <div className="reservation-info-row">
            <span className="reservation-info-label"><Phone size={16} /> Contact</span>
            <span className="reservation-info-value">{reservation.contactNumber || '—'}</span>
          </div>
          <div className="reservation-info-row">
            <span className="reservation-info-label"><Car size={16} /> Car ID</span>
            <span className="reservation-info-value" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--font-sm)' }}>
              {reservation.carId || '—'}
            </span>
          </div>
          <div className="reservation-info-row">
            <span className="reservation-info-label"><Zap size={16} /> Port ID</span>
            <span className="reservation-info-value" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--font-sm)' }}>
              {reservation.portId || '—'}
            </span>
          </div>
          <div className="reservation-info-row">
            <span className="reservation-info-label"><Zap size={16} /> Reservation ID</span>
            <span className="reservation-info-value" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--font-sm)' }}>
              {reservation.reservationId}
            </span>
          </div>
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="reservation-detail-actions">
        {canConfirm && (
          <Button variant="primary" size="lg" icon={CheckCircle} onClick={() => setConfirmModalOpen(true)} fullWidth>
            Confirm Reservation
          </Button>
        )}
        {canCancel && (
          <Button variant="destructive" size="lg" icon={XCircle} onClick={() => setCancelModalOpen(true)} fullWidth>
            Cancel Reservation
          </Button>
        )}
      </div>

      {/* Cancel Modal */}
      <Modal
        open={cancelModalOpen}
        onClose={() => setCancelModalOpen(false)}
        title="Cancel Reservation"
        destructive
        actions={
          <>
            <Button variant="secondary" onClick={() => setCancelModalOpen(false)}>Back</Button>
            <Button variant="destructive" onClick={handleCancel} loading={cancelling}>Confirm Cancellation</Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            Are you sure you want to cancel this reservation?
          </p>
          <div className="input-group">
            <label className="input-label">Reason for cancellation</label>
            <select
              className="input-field"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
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
            Enter the 6-digit OTP code sent to your phone.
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
