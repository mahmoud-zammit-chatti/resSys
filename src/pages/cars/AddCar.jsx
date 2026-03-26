import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/api';
import { useToast } from '../../contexts/ToastContext';
import { validators, parseApiError } from '../../utils/helpers';
import { useForm } from '../../hooks/useHooks';
import { Button, Input, FileUploader, Card, AlertBanner, ProgressBar } from '../../components/Components';
import { ArrowLeft, CheckCircle, Car } from 'lucide-react';
import './Cars.css';

export default function AddCar() {
  const navigate = useNavigate();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [progress, setProgress] = useState(0);
  const [success, setSuccess] = useState(null);

  const { values, getFieldProps, validate, setFieldErrors } = useForm(
    { plateNumber: '', chassisNumber: '' },
    { plateNumber: validators.plateNumber, chassisNumber: validators.chassisNumber }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    setFileError('');
    if (!validate()) return;
    if (!file) { setFileError('Carte grise image is required'); return; }

    setLoading(true);
    // Simulate upload progress
    const progressInterval = setInterval(() => {
      setProgress(prev => Math.min(prev + 15, 90));
    }, 200);

    try {
      const result = await api.addCar({
        plateNumber: values.plateNumber.toUpperCase(),
        chassisNumber: values.chassisNumber.toUpperCase(),
        carteGriseImage: file
      });
      clearInterval(progressInterval);
      setProgress(100);
      setSuccess(result);
      toast.success('Vehicle registered successfully!');
    } catch (err) {
      clearInterval(progressInterval);
      setProgress(0);
      const { message, fieldErrors } = parseApiError(err);
      if (Object.keys(fieldErrors).length) setFieldErrors(fieldErrors);
      else setApiError(message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="add-car-page animate-fade-in">
        <Card>
          <div className="add-car-success">
            <div className="add-car-success-icon"><CheckCircle size={36} /></div>
            <h3>Vehicle Registered!</h3>
            <p>Your vehicle <strong>{success.PlateNumber}</strong> is now being verified. This may take a few minutes.</p>
            <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'center' }}>
              <Button variant="primary" onClick={() => navigate('/cars')}>View My Cars</Button>
              <Button variant="secondary" onClick={() => { setSuccess(null); setProgress(0); }}>Add Another</Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="add-car-page animate-fade-in">
      <button className="car-details-back" onClick={() => navigate('/cars')}>
        <ArrowLeft size={16} /> Back to My Cars
      </button>

      <h2>Add New Vehicle</h2>
      <p>Register your Tesla with secure document verification</p>

      <Card>
        {apiError && <AlertBanner type="error" dismissible onDismiss={() => setApiError('')}>{apiError}</AlertBanner>}

        <form className="add-car-form" onSubmit={handleSubmit}>
          <Input
            label="Plate Number"
            placeholder="e.g., 123TUN4567 or 139 تونس 5022"
            hint="Tunisian plate format"
            icon={Car}
            {...getFieldProps('plateNumber')}
          />

          <Input
            label="Chassis Number (VIN)"
            placeholder="e.g., WBAJB0C51JB084264"
            hint="17 uppercase alphanumeric characters"
            {...getFieldProps('chassisNumber')}
            onChange={(e) => getFieldProps('chassisNumber').onChange({ target: { value: e.target.value.toUpperCase() } })}
            maxLength={17}
          />

          <FileUploader
            label="Carte Grise (Registration Card)"
            accept="image/*"
            value={file}
            onChange={setFile}
            error={fileError}
            hint="Upload a clear photo of your carte grise"
          />

          {loading && <ProgressBar progress={progress} />}

          <div className="add-car-actions">
            <Button type="submit" fullWidth loading={loading} size="lg">Register Vehicle</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
