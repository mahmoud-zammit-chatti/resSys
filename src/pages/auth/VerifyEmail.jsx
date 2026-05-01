import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api } from '../../api/api';
import { useCountdown } from '../../hooks/useHooks';
import { useToast } from '../../contexts/ToastContext';
import { parseApiError } from '../../utils/helpers';
import { Button, OTPInput, CountdownDisplay, AlertBanner } from '../../components/Components';
import { Mail, CheckCircle } from 'lucide-react';

export default function VerifyEmail() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const passedEmail = location.state?.email || '';
  const [email, setEmail] = useState(passedEmail);
  const countdown = useCountdown(120);

  const handleVerify = async () => {
    if (code.length !== 6) { setError('Please enter the complete 6-digit code'); return; }
    setLoading(true);
    setError('');
    try {
      await api.verifyEmail({ email, code });
      setSuccess(true);
      toast.success('Email verified successfully!');
      setTimeout(() => navigate('/login'), 2000);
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
      await api.resendEmailVerification({ email });
      toast.info('Verification email resent');
      countdown.start();
    } catch (err) {
      toast.error('Failed to resend verification email');
    } finally {
      setResending(false);
    }
  };

  if (success) {
    return (
      <div className="auth-card">
        <div className="auth-success">
          <div className="auth-success-icon"><CheckCircle size={36} /></div>
          <h3>Email Verified!</h3>
          <p>Redirecting you to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-card">
      <div className="auth-card-header">
        <h2>Verify Email</h2>
        <p>Enter the 6-digit code sent to <strong>{email || 'your email'}</strong></p>
      </div>

      {!passedEmail && (
        <div style={{ marginBottom: 'var(--space-5)' }}>
          <div className="input-group">
            <label className="input-label">Email Address</label>
            <div className="input-wrapper">
              <Mail className="input-icon" size={18} />
              <input
                type="email"
                className="input-field input-has-icon"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
        </div>
      )}

      {error && <AlertBanner type="error" dismissible onDismiss={() => setError('')}>{error}</AlertBanner>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', alignItems: 'center', marginTop: 'var(--space-4)' }}>
        <OTPInput value={code} onChange={setCode} error={error ? ' ' : undefined} />

        <Button onClick={handleVerify} fullWidth loading={loading} size="lg" disabled={code.length !== 6}>
          Verify Email
        </Button>

        <div style={{ textAlign: 'center' }}>
          {countdown.isActive ? (
            <CountdownDisplay seconds={countdown.seconds} />
          ) : (
            <Button variant="ghost" onClick={handleResend} loading={resending} size="sm">
              Resend code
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
