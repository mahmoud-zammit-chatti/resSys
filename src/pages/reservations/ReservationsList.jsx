import { useState, useEffect } from 'react';
import { api } from '../../api/api';
import { useToast } from '../../contexts/ToastContext';
import { Card, Badge, Button, PageLoader, EmptyState, Modal } from '../../components/Components';
import { Calendar, Car, Zap, Clock, XCircle, RefreshCw } from 'lucide-react';
import { formatDateTime } from '../../utils/helpers';

export default function ReservationsList() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const toast = useToast();

  const loadReservations = async () => {
    setLoading(true);
    try {
      const data = await api.getAllReservations();
      // Ensure we get an array
      setReservations(Array.isArray(data) ? data : []);
    } catch (e) {
      toast.error('Failed to load reservations');
    }
    setLoading(false);
  };

  useEffect(() => {
    loadReservations();
  }, []);

  const handleCancelClick = (res) => {
    setSelectedReservation(res);
    setCancelReason('');
    setCancelModalOpen(true);
  };

  const handleCancelConfirm = async () => {
    if (!cancelReason.trim()) {
      toast.error('Please provide a cancellation reason');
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

  if (loading) return <PageLoader message="Loading your reservations..." />;

  return (
    <div className="reservations-list animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: 'var(--font-xl)', fontWeight: 'var(--weight-bold)' }}>My Reservations</h2>
          <p style={{ color: 'var(--color-text-tertiary)', fontSize: 'var(--font-sm)' }}>Manage your port bookings</p>
        </div>
        <Button variant="ghost" size="sm" icon={RefreshCw} onClick={loadReservations}>
          Refresh
        </Button>
      </div>

      {reservations.length === 0 ? (
         <EmptyState 
           icon={Calendar} 
           title="No reservations yet" 
           description="You haven't booked any charging ports yet." 
         />
      ) : (
        <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
          {reservations.map(res => (
            <Card key={res.reservationId} hover>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
                <div style={{ display: 'flex', gap: 'var(--space-4)' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-lg)', background: 'var(--color-accent-dim)', color: 'var(--color-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Zap size={20} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: 'var(--font-md)', fontWeight: 'var(--weight-bold)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      Booking #{res.reservationId.substring(0, 8)}
                      <Badge status={res.status} size="sm" />
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)', marginTop: 'var(--space-2)', fontSize: 'var(--font-sm)', color: 'var(--color-text-tertiary)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}><Car size={14} /> Car ID: {res.carId}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}><Zap size={14} /> Port ID: {res.portId}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}><Clock size={14} /> {res.duration} hours</div>
                    </div>
                  </div>
                </div>
                <div>
                  {(res.status === 'PENDING' || res.status === 'CONFIRMED') && (
                    <Button variant="destructive" size="sm" icon={XCircle} onClick={() => handleCancelClick(res)}>
                      Cancel
                    </Button>
                  )}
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
            Are you sure you want to cancel this reservation?
          </p>
          <div className="input-group">
            <label className="input-label">Reason for cancellation</label>
            <textarea 
              className="input-field" 
              placeholder="E.g., Plans changed" 
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              rows={3}
              style={{ resize: 'none' }}
              autoFocus
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
