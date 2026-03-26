import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useForm } from '../../hooks/useHooks';
import { useToast } from '../../contexts/ToastContext';
import { validators, parseApiError } from '../../utils/helpers';
import { Button, Input, AlertBanner } from '../../components/Components';
import { User, Phone, Mail, Lock } from 'lucide-react';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const { values, getFieldProps, validate, setFieldErrors } = useForm(
    { fullName: '', phoneNumber: '', email: '', password: '' },
    { fullName: validators.fullName, phoneNumber: validators.phone, email: validators.email, password: validators.password }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const result = await register(values);
      navigate('/register/result', { state: { result, email: values.email } });
    } catch (err) {
      const { message, fieldErrors } = parseApiError(err);
      if (Object.keys(fieldErrors).length) setFieldErrors(fieldErrors);
      else setApiError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <div className="auth-card-header">
        <h2>Create Account</h2>
        <p>Join the premium EV charging network</p>
      </div>

      {apiError && <AlertBanner type="error" dismissible onDismiss={() => setApiError('')}>{apiError}</AlertBanner>}

      <form className="auth-form" onSubmit={handleSubmit}>
        <Input label="Full Name" placeholder="Ahmed Ben Salem" icon={User} {...getFieldProps('fullName')} />
        <Input label="Phone Number" placeholder="12345678" icon={Phone} hint="8 digits only" {...getFieldProps('phoneNumber')} />
        <Input label="Email" type="email" placeholder="you@example.com" icon={Mail} {...getFieldProps('email')} />
        <Input label="Password" type="password" placeholder="Minimum 8 characters" icon={Lock} {...getFieldProps('password')} />
        <Button type="submit" fullWidth loading={loading} size="lg">Create Account</Button>
      </form>

      <div className="auth-footer">
        Already have an account? <Link to="/login">Sign in</Link>
      </div>
    </div>
  );
}
