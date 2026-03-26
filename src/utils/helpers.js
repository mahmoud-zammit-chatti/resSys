// Validation utilities for forms
export const validators = {
  required: (value) => {
    if (!value || (typeof value === 'string' && !value.trim())) {
      return 'This field is required';
    }
    return null;
  },

  email: (value) => {
    if (!value) return 'Email is required';
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(value)) return 'Please enter a valid email address';
    return null;
  },

  password: (value) => {
    if (!value) return 'Password is required';
    if (value.length < 8) return 'Password must be at least 8 characters';
    return null;
  },

  phone: (value) => {
    if (!value) return 'Phone number is required';
    if (!/^\d{8}$/.test(value)) return 'Phone number must be exactly 8 digits';
    return null;
  },

  fullName: (value) => {
    if (!value || !value.trim()) return 'Full name is required';
    if (value.trim().length < 2) return 'Name must be at least 2 characters';
    return null;
  },

  plateNumber: (value) => {
    if (!value) return 'Plate number is required';
    const re = /^\d{1,3}(TUN|تونس)\d{1,4}$/i;
    if (!re.test(value.replace(/\s/g, ''))) return 'Invalid Tunisian plate format (e.g., 123TUN4567 or 123 تونس 4567)';
    return null;
  },

  chassisNumber: (value) => {
    if (!value) return 'Chassis number is required';
    if (!/^[A-Z0-9]{17}$/.test(value)) return 'Chassis must be 17 uppercase alphanumeric characters';
    return null;
  },

  otpCode: (value) => {
    if (!value) return 'Code is required';
    if (!/^\d{6}$/.test(value)) return 'Code must be 6 digits';
    return null;
  },

  stationName: (value) => {
    if (!value || !value.trim()) return 'Station name is required';
    return null;
  },

  longitude: (value) => {
    const num = parseFloat(value);
    if (isNaN(num)) return 'Valid longitude is required';
    if (num < -180 || num > 180) return 'Longitude must be between -180 and 180';
    return null;
  },

  latitude: (value) => {
    const num = parseFloat(value);
    if (isNaN(num)) return 'Valid latitude is required';
    if (num < -90 || num > 90) return 'Latitude must be between -90 and 90';
    return null;
  },

  city: (value) => {
    if (!value || !value.trim()) return 'City is required';
    return null;
  },

  town: (value) => {
    if (!value || !value.trim()) return 'Town is required';
    return null;
  }
};

export function validateForm(values, rules) {
  const errors = {};
  for (const [field, validator] of Object.entries(rules)) {
    const error = validator(values[field]);
    if (error) errors[field] = error;
  }
  return errors;
}

export function parseApiError(error) {
  if (error && error.details && Array.isArray(error.details)) {
    const fieldErrors = {};
    error.details.forEach(d => {
      if (d.field) fieldErrors[d.field] = d.message;
    });
    return { message: error.message, fieldErrors };
  }
  return { message: error?.message || 'An unexpected error occurred', fieldErrors: {} };
}

export function formatDate(instant) {
  if (!instant) return '—';
  const date = new Date(instant);
  return date.toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric'
  });
}

export function formatDateTime(instant) {
  if (!instant) return '—';
  const date = new Date(instant);
  return date.toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

export function formatCountdown(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function getRelativeTime(instant) {
  if (!instant) return '';
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  const diffMs = new Date(instant) - new Date();
  const diffDays = Math.round(diffMs / 86400000);
  const diffHours = Math.round(diffMs / 3600000);
  const diffMins = Math.round(diffMs / 60000);

  if (Math.abs(diffDays) > 0) return rtf.format(diffDays, 'day');
  if (Math.abs(diffHours) > 0) return rtf.format(diffHours, 'hour');
  if (Math.abs(diffMins) > 0) return rtf.format(diffMins, 'minute');
  return 'just now';
}

export function classNames(...args) {
  return args.filter(Boolean).join(' ');
}
