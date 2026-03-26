import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../api/api';
import { useToast } from '../../contexts/ToastContext';
import { Card, Badge, Button, Modal, FileUploader, AlertBanner, PageLoader } from '../../components/Components';
import { ArrowLeft, Car, Lock, Trash2, RefreshCw, Clock } from 'lucide-react';
import { formatDate, formatDateTime } from '../../utils/helpers';
import './Cars.css';

export default function CarDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [resendModal, setResendModal] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendFile, setResendFile] = useState(null);
  const [blockInfo, setBlockInfo] = useState(null);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    api.getCar(id).then(data => { setCar(data); setLoading(false); }).catch(() => { setLoading(false); });
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.deleteCar(id);
      toast.success('Vehicle deleted');
      navigate('/cars');
    } catch (e) {
      toast.error('Failed to delete vehicle');
    }
    setDeleting(false);
  };

  const handleResend = async () => {
    setResending(true);
    setApiError('');
    try {
      await api.resendCarVerification(id, { carteGrise: resendFile });
      toast.success('Verification resent');
      setResendModal(false);
      setCar(prev => ({ ...prev, status: 'UNVERIFIED' }));
    } catch (err) {
      if (err.status === 423) {
        const hours = err.details?.find(d => d.field === 'hoursRemaining')?.message || '0';
        const mins = err.details?.find(d => d.field === 'minutesRemaining')?.message || '0';
        setBlockInfo({ hours, minutes: mins });
        setApiError(`Vehicle is locked. Please wait ${hours}h ${mins}m before retrying.`);
      } else {
        setApiError(err.message || 'Failed to resend verification');
      }
    }
    setResending(false);
  };

  if (loading) return <PageLoader message="Loading vehicle details..." />;
  if (!car) return <div style={{ textAlign: 'center', padding: 'var(--space-16)', color: 'var(--color-text-tertiary)' }}>Vehicle not found</div>;

  return (
    <div className="car-details animate-fade-in">
      <button className="car-details-back" onClick={() => navigate('/cars')}>
        <ArrowLeft size={16} /> Back to My Cars
      </button>

      <Card>
        <div className="car-details-header">
          <div style={{ flex: 1 }}>
            <div className="car-details-plate">{car.plateNumber}</div>
          </div>
          <Badge status={car.status} size="lg" />
        </div>

        <div style={{ marginTop: 'var(--space-6)' }}>
          <div className="car-detail-row">
            <span className="car-detail-label">Plate Number</span>
            <span className="car-detail-value" style={{ fontFamily: 'var(--font-mono)' }}>{car.plateNumber}</span>
          </div>
          <div className="car-detail-row">
            <span className="car-detail-label">Chassis Number</span>
            <span className="car-detail-value" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--font-sm)' }}>{car.chassisNumber || '—'}</span>
          </div>
          <div className="car-detail-row">
            <span className="car-detail-label">Status</span>
            <Badge status={car.status} />
          </div>
          <div className="car-detail-row">
            <span className="car-detail-label">Registered</span>
            <span className="car-detail-value">{formatDateTime(car.registrationDate)}</span>
          </div>
        </div>
      </Card>

      {/* Blocked Panel */}
      {car.status === 'BLOCKED' && (
        <div className="car-blocked-panel">
          <div className="car-blocked-icon"><Lock size={28} /></div>
          <h3>Vehicle Blocked</h3>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--font-sm)' }}>
            This vehicle has been blocked due to verification issues.
            {blockInfo ? ` Wait ${blockInfo.hours}h ${blockInfo.minutes}m before retrying.` : ' You can retry verification after 24 hours.'}
          </p>
          {blockInfo && (
            <div className="car-blocked-time">
              <Clock size={18} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />
              {blockInfo.hours}h {blockInfo.minutes}m remaining
            </div>
          )}
        </div>
      )}

      {apiError && <AlertBanner type="error" dismissible onDismiss={() => setApiError('')}>{apiError}</AlertBanner>}

      {/* Actions */}
      <div className="car-detail-actions">
        {(car.status === 'UNVERIFIED' || car.status === 'BLOCKED') && (
          <Button variant="primary" icon={RefreshCw} onClick={() => setResendModal(true)}>
            {car.status === 'BLOCKED' ? 'Retry Verification' : 'Resend Verification'}
          </Button>
        )}
        <Button variant="destructive" icon={Trash2} onClick={() => setDeleteModal(true)}>
          Delete Vehicle
        </Button>
      </div>

      {/* Delete Modal */}
      <Modal
        open={deleteModal}
        onClose={() => setDeleteModal(false)}
        title="Delete Vehicle"
        destructive
        actions={
          <>
            <Button variant="secondary" onClick={() => setDeleteModal(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} loading={deleting}>Delete</Button>
          </>
        }
      >
        <p style={{ color: 'var(--color-text-secondary)' }}>
          Are you sure you want to delete <strong>{car.plateNumber}</strong>? This action cannot be undone.
        </p>
      </Modal>

      {/* Resend Modal */}
      <Modal
        open={resendModal}
        onClose={() => setResendModal(false)}
        title="Resend Verification"
        actions={
          <>
            <Button variant="secondary" onClick={() => setResendModal(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleResend} loading={resending}>Send</Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            Upload a new carte grise image to retry verification for <strong>{car.plateNumber}</strong>.
          </p>
          <FileUploader
            label="New Carte Grise"
            accept="image/*"
            value={resendFile}
            onChange={setResendFile}
          />
        </div>
      </Modal>
    </div>
  );
}
