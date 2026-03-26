import { useLocation, Link, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, Mail, Phone, ArrowRight } from 'lucide-react';
import { Button } from '../../components/Components';

export default function RegisterResult() {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state?.result;
  const email = location.state?.email;

  if (!result) {
    return (
      <div className="auth-card">
        <div className="auth-success">
          <h3>No registration data</h3>
          <p>Please register first.</p>
          <Link to="/register"><Button variant="primary">Go to Register</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-card">
      <div className="auth-card-header">
        <h2>Account Created!</h2>
        <p>We've sent verification codes to activate your account.</p>
      </div>

      <div className="channel-status">
        <div className={`channel-item ${result.emailSent ? 'channel-sent' : 'channel-failed'}`}>
          <span className="channel-icon">
            {result.emailSent ? <CheckCircle size={20} color="var(--color-success)" /> : <XCircle size={20} color="var(--color-danger)" />}
          </span>
          <div className="channel-text">
            <strong>Email Verification</strong>
            <div style={{ fontSize: 'var(--font-sm)', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>
              {result.emailMsg || (result.emailSent ? 'Verification email sent' : 'Failed to send email')}
            </div>
          </div>
          <span className="channel-status-badge" style={{ color: result.emailSent ? 'var(--color-success)' : 'var(--color-danger)' }}>
            {result.emailSent ? 'Sent' : 'Failed'}
          </span>
        </div>

        <div className={`channel-item ${result.SmsSent ? 'channel-sent' : 'channel-failed'}`}>
          <span className="channel-icon">
            {result.SmsSent ? <CheckCircle size={20} color="var(--color-success)" /> : <XCircle size={20} color="var(--color-danger)" />}
          </span>
          <div className="channel-text">
            <strong>SMS Verification</strong>
            <div style={{ fontSize: 'var(--font-sm)', color: 'var(--color-text-tertiary)', marginTop: '2px' }}>
              {result.SmsMsg || (result.SmsSent ? 'OTP sent to your phone' : 'Failed to send SMS')}
            </div>
          </div>
          <span className="channel-status-badge" style={{ color: result.SmsSent ? 'var(--color-success)' : 'var(--color-danger)' }}>
            {result.SmsSent ? 'Sent' : 'Failed'}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', marginTop: 'var(--space-4)' }}>
        {result.emailSent && (
          <Button fullWidth onClick={() => navigate('/verify-email', { state: { email } })} iconRight>
            Verify Email <ArrowRight size={16} />
          </Button>
        )}
        <Link to="/login" style={{ width: '100%' }}>
          <Button variant="secondary" fullWidth>Go to Login</Button>
        </Link>
      </div>

      <div className="auth-footer">
        <p style={{ fontSize: 'var(--font-xs)', color: 'var(--color-text-tertiary)' }}>
          You must verify your email before logging in. Phone verification happens after login.
        </p>
      </div>
    </div>
  );
}
