import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/api';
import { useToast } from '../../contexts/ToastContext';
import { Card, Badge, Button, FilterChips, SearchBar, EmptyState, Modal, SkeletonCard } from '../../components/Components';
import { Car, Plus, Trash2, ChevronRight } from 'lucide-react';
import { formatDate } from '../../utils/helpers';
import './Cars.css';

export default function MyCars() {
  const navigate = useNavigate();
  const toast = useToast();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [deleteAllModal, setDeleteAllModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    api.getMyCars().then(data => { setCars(data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const filtered = cars.filter(car => {
    if (filter !== 'ALL' && car.status !== filter) return false;
    if (search && !car.plateNumber.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const filterOptions = [
    { value: 'ALL', label: 'All', count: cars.length },
    { value: 'VERIFIED', label: 'Verified', count: cars.filter(c => c.status === 'VERIFIED').length },
    { value: 'UNVERIFIED', label: 'Unverified', count: cars.filter(c => c.status === 'UNVERIFIED').length },
    { value: 'BLOCKED', label: 'Blocked', count: cars.filter(c => c.status === 'BLOCKED').length },
  ];

  const handleDeleteAll = async () => {
    setDeleting(true);
    try {
      await api.deleteAllCars();
      setCars([]);
      toast.success('All vehicles deleted');
      setDeleteAllModal(false);
    } catch (e) {
      toast.error('Failed to delete vehicles');
    }
    setDeleting(false);
  };

  if (loading) {
    return (
      <div className="cars-page">
        <div className="cars-header"><h2>My Vehicles</h2></div>
        <div className="cars-grid">{[1,2,3].map(i => <SkeletonCard key={i} />)}</div>
      </div>
    );
  }

  return (
    <div className="cars-page animate-fade-in">
      <div className="cars-header">
        <div>
          <h2>My Vehicles</h2>
          <p>{cars.length} vehicle{cars.length !== 1 ? 's' : ''} registered</p>
        </div>
        <div className="cars-header-actions">
          {cars.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => setDeleteAllModal(true)} icon={Trash2}>
              Delete All
            </Button>
          )}
          <Button onClick={() => navigate('/cars/add')} icon={Plus}>Add Vehicle</Button>
        </div>
      </div>

      <div className="cars-toolbar">
        <FilterChips options={filterOptions} value={filter} onChange={setFilter} />
        <SearchBar value={search} onChange={setSearch} placeholder="Search by plate number..." />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Car}
          title={cars.length === 0 ? 'No vehicles yet' : 'No matching vehicles'}
          description={cars.length === 0 ? 'Register your first vehicle to get started' : 'Try adjusting your filters'}
          action={cars.length === 0 && <Button onClick={() => navigate('/cars/add')} icon={Plus}>Add Vehicle</Button>}
        />
      ) : (
        <div className="cars-grid">
          {filtered.map((car, i) => (
            <Card key={car.id || car.carId || car.plateNumber} className="car-card" hover onClick={() => navigate(`/cars/${car.id || car.carId}`)} style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="car-card-header">
                <div className="car-card-plate-icon">
                  <Car size={20} />
                </div>
                <Badge status={car.status} />
              </div>
              <div className="car-card-plate">{car.plateNumber}</div>
              <div className="car-card-meta">
                <span>Registered {formatDate(car.registrationDate)}</span>
              </div>
              <div className="car-card-action">
                <span>View Details</span>
                <ChevronRight size={16} />
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={deleteAllModal}
        onClose={() => setDeleteAllModal(false)}
        title="Delete All Vehicles"
        destructive
        actions={
          <>
            <Button variant="secondary" onClick={() => setDeleteAllModal(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteAll} loading={deleting}>Delete All</Button>
          </>
        }
      >
        <p style={{ color: 'var(--color-text-secondary)' }}>
          Are you sure you want to delete all {cars.length} vehicle{cars.length !== 1 ? 's' : ''}?
          This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
}
