import { useState, useEffect, useCallback, useRef } from 'react';

// ── useCountdown ──
export function useCountdown(initialSeconds = 120) {
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const intervalRef = useRef(null);

  const start = useCallback((duration = initialSeconds) => {
    setSeconds(duration);
    setIsActive(true);
  }, [initialSeconds]);

  const stop = useCallback(() => {
    setIsActive(false);
    setSeconds(0);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    if (!isActive || seconds <= 0) {
      if (seconds <= 0 && isActive) setIsActive(false);
      return;
    }
    intervalRef.current = setInterval(() => {
      setSeconds(prev => {
        if (prev <= 1) {
          setIsActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [isActive, seconds]);

  return { seconds, isActive, start, stop };
}

// ── useForm ──
export function useForm(initialValues, validationRules = {}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const setValue = useCallback((field, value) => {
    setValues(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }, [errors]);

  const setFieldError = useCallback((field, message) => {
    setErrors(prev => ({ ...prev, [field]: message }));
  }, []);

  const setFieldErrors = useCallback((fieldErrors) => {
    setErrors(prev => ({ ...prev, ...fieldErrors }));
  }, []);

  const touch = useCallback((field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
  }, []);

  const validate = useCallback(() => {
    const newErrors = {};
    for (const [field, validator] of Object.entries(validationRules)) {
      const error = validator(values[field]);
      if (error) newErrors[field] = error;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [values, validationRules]);

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  }, [initialValues]);

  const getFieldProps = useCallback((field) => ({
    value: values[field] || '',
    onChange: (e) => setValue(field, e.target ? e.target.value : e),
    onBlur: () => touch(field),
    error: touched[field] ? errors[field] : undefined,
  }), [values, errors, touched, setValue, touch]);

  return {
    values,
    errors,
    touched,
    setValue,
    setFieldError,
    setFieldErrors,
    touch,
    validate,
    reset,
    getFieldProps,
    setValues
  };
}

// ── useApiCall ──
export function useApiCall() {
  const [state, setState] = useState({
    loading: false,
    error: null,
    data: null,
    success: false,
  });

  const execute = useCallback(async (apiFunc, ...args) => {
    setState({ loading: true, error: null, data: null, success: false });
    try {
      const result = await apiFunc(...args);
      setState({ loading: false, error: null, data: result, success: true });
      return result;
    } catch (err) {
      setState({ loading: false, error: err, data: null, success: false });
      throw err;
    }
  }, []);

  const reset = useCallback(() => {
    setState({ loading: false, error: null, data: null, success: false });
  }, []);

  return { ...state, execute, reset };
}
