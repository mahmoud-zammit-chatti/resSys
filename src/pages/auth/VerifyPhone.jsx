import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/api';
import { useAuth } from '../../contexts/AuthContext';
import { useCountdown } from '../../hooks/useHooks';
import { useToast } from '../../contexts/ToastContext';
import { parseApiError } from '../../utils/helpers';
import { Button, OTPInput, CountdownDisplay, AlertBanner } from '../../components/Components';
import { CheckCircle, Phone } from 'lucide-react';

export default function VerifyPhone() {
  const navigate = useNavigate();
  const { completePhoneVerification } = useAuth();
  const toast = useToast();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const countdown = useCountdown(120);

  const handleVerify = async () => {
    if (code.length !== 6) { setError('Please enter the complete 6-digit code'); return; }
    setLoading(true);
    setError('');
    try {
      await api.verifyPhone({ code });
      setSuccess(true);
      completePhoneVerification();
      toast.success('Phone verified! Account is now active.');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      const { message } = parseApiError(err);
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown.isActive) return;
    setResending(true);
    try {
      await api.resendPhoneVerification();
      toast.info('Verification SMS resent');
      countdown.start();
    } catch (err) {
      toast.error('Failed to resend SMS');
    } finally {
      setResending(false);
    }
  };

  if (success) {
    return (
      <div className="auth-card">
        <div className="auth-success">
          <div className="auth-success-icon"><CheckCircle size={36} /></div>
          <h3>Phone Verified!</h3>
          <p>Your account is now active. Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-card">
      <div className="auth-card-header">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 'var(--space-4)' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: 'var(--radius-full)', background: 'var(--color-accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-accent)' }}>
            <Phone size={24} />
          </div>
        </div>
        <h2>Verify Phone</h2>
        <p>Enter the 6-digit code sent via SMS to complete your registration</p>
      </div>

      {error && <AlertBanner type="error" dismissible onDismiss={() => setError('')}>{error}</AlertBanner>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', alignItems: 'center', marginTop: 'var(--space-4)' }}>
        <OTPInput value={code} onChange={setCode} error={error ? ' ' : undefined} />

        <Button onClick={handleVerify} fullWidth loading={loading} size="lg" disabled={code.length !== 6}>
          Verify & Activate Account
        </Button>

        <div style={{ textAlign: 'center' }}>
          {countdown.isActive ? (
            <CountdownDisplay seconds={countdown.seconds} />
          ) : (
            <Button variant="ghost" onClick={handleResend} loading={resending} size="sm">
              Resend SMS code
            </Button>
          )}
        </div>
      </div>

      <div className="auth-footer" style={{ marginTop: 'var(--space-4)' }}>
        <p style={{ fontSize: 'var(--font-xs)', color: 'var(--color-text-tertiary)' }}>
          Demo: use code <strong style={{ color: 'var(--color-accent)' }}>123456</strong> to verify
        </p>
      </div>
    </div>
  );
}
