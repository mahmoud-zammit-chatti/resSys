import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useForm } from '../../hooks/useHooks';
import { useToast } from '../../contexts/ToastContext';
import { validators, parseApiError } from '../../utils/helpers';
import { Button, Input, AlertBanner } from '../../components/Components';
import { Mail, Lock } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const { values, getFieldProps, validate } = useForm(
    { email: '', password: '' },
    { email: validators.email, password: validators.password }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const result = await login(values);
      toast.success('Welcome back!');
      if (result.user?.status !== 'ACTIVE') {
        navigate('/verify-phone');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      const { message } = parseApiError(err);
      setApiError(message);
      if (err.status === 401 && message.toLowerCase().includes('verify your email')) {
        setApiError(message + ' Please verify your email first.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <div className="auth-card-header">
        <h2>Welcome Back</h2>
        <p>Sign in to your EV charging account</p>
      </div>

      {apiError && (
        <AlertBanner type="error" dismissible onDismiss={() => setApiError('')}>
          {apiError}
          {apiError.toLowerCase().includes('verify') && (
            <span style={{ display: 'block', marginTop: '4px' }}>
              <Link to="/verify-email" style={{ fontSize: 'var(--font-xs)' }}>→ Go to email verification</Link>
            </span>
          )}
        </AlertBanner>
      )}

      <form className="auth-form" onSubmit={handleSubmit}>
        <Input label="Email" type="email" placeholder="you@example.com" icon={Mail} {...getFieldProps('email')} />
        <Input label="Password" type="password" placeholder="Enter your password" icon={Lock} {...getFieldProps('password')} />
        <Button type="submit" fullWidth loading={loading} size="lg">Sign In</Button>
      </form>

      <div className="auth-footer">
        Don't have an account? <Link to="/register">Create one</Link>
      </div>
    </div>
  );
}
