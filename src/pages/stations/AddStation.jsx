import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../api/api';
import { useToast } from '../../contexts/ToastContext';
import { useForm } from '../../hooks/useHooks';
import { validators, parseApiError } from '../../utils/helpers';
import { Card, Button, Input, AlertBanner, ErrorState } from '../../components/Components';
import { ArrowLeft, CheckCircle, MapPin } from 'lucide-react';
import './Stations.css';

export default function AddStation() {
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [success, setSuccess] = useState(null);

  const { values, getFieldProps, validate, setFieldErrors } = useForm(
    { stationName: '', latitude: '', longitude: '', city: '', town: '' },
    { stationName: validators.stationName, latitude: validators.latitude, longitude: validators.longitude, city: validators.city, town: validators.town }
  );

  if (!isAdmin) {
    return (
      <ErrorState
        status={403}
        title="Admin Only"
        message="Only administrators can add charging stations."
        action={<Button onClick={() => navigate('/stations')}>View Stations</Button>}
      />
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const result = await api.addStation({
        stationName: values.stationName,
        latitude: parseFloat(values.latitude),
        longitude: parseFloat(values.longitude),
        city: values.city,
        town: values.town
      });
      setSuccess(result);
      toast.success('Station added successfully!');
    } catch (err) {
      const { message, fieldErrors } = parseApiError(err);
      if (Object.keys(fieldErrors).length) setFieldErrors(fieldErrors);
      else setApiError(message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="add-station-page animate-fade-in">
        <Card>
          <div className="add-car-success">
            <div className="add-car-success-icon"><CheckCircle size={36} /></div>
            <h3>Station Added!</h3>
            <p>The station <strong>{success.stationName}</strong> has been created in {success.cityName}.</p>
            <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'center' }}>
              <Button variant="primary" onClick={() => navigate(`/stations/${success.stationId}`)}>View Station</Button>
              <Button variant="secondary" onClick={() => navigate('/stations')}>All Stations</Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="add-station-page animate-fade-in">
      <button className="station-details-back" onClick={() => navigate('/stations')}>
        <ArrowLeft size={16} /> Back to Stations
      </button>

      <h2>Add Charging Station</h2>
      <p>Register a new EV charging station (Admin only)</p>

      <Card>
        {apiError && <AlertBanner type="error" dismissible onDismiss={() => setApiError('')}>{apiError}</AlertBanner>}

        <form className="add-station-form" onSubmit={handleSubmit}>
          <Input label="Station Name" placeholder="e.g., Tunis City Center Hub" icon={MapPin} {...getFieldProps('stationName')} />

          <div className="add-station-row">
            <Input label="Latitude" type="number" step="any" placeholder="e.g., 36.7998" {...getFieldProps('latitude')} />
            <Input label="Longitude" type="number" step="any" placeholder="e.g., 10.1658" {...getFieldProps('longitude')} />
          </div>

          <div className="add-station-row">
            <Input label="City" placeholder="e.g., Tunis" {...getFieldProps('city')} />
            <Input label="Town" placeholder="e.g., Bab Bhar" {...getFieldProps('town')} />
          </div>

          <div className="add-station-actions">
            <Button type="submit" fullWidth loading={loading} size="lg">Add Station</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
