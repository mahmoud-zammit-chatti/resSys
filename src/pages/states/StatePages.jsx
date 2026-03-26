import { useNavigate } from 'react-router-dom';
import { Button, ErrorState } from '../../components/Components';
import { Home } from 'lucide-react';

export function NotFound() {
  const navigate = useNavigate();
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <ErrorState
        status={404}
        action={<Button onClick={() => navigate('/')} icon={Home}>Go Home</Button>}
      />
    </div>
  );
}

export function Forbidden() {
  const navigate = useNavigate();
  return (
    <ErrorState
      status={403}
      action={<Button onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>}
    />
  );
}

export function Locked({ hours, minutes, message }) {
  const navigate = useNavigate();
  return (
    <ErrorState
      status={423}
      title="Resource Locked"
      message={message || `Please wait ${hours || 0}h ${minutes || 0}m before retrying.`}
      action={<Button onClick={() => navigate(-1)}>Go Back</Button>}
    />
  );
}

export function NetworkError() {
  return (
    <ErrorState
      status="network"
      action={<Button onClick={() => window.location.reload()}>Retry</Button>}
    />
  );
}

export function ComingSoon({ feature }) {
  return (
    <div className="coming-soon-page">
      <div className="coming-soon-content animate-fade-in">
        <div className="coming-soon-badge">Coming Soon</div>
        <h2>{feature || 'Feature'}</h2>
        <p>This feature is on our roadmap and will be available soon. Stay tuned!</p>
        <div className="coming-soon-dots">
          <span className="coming-soon-dot" />
          <span className="coming-soon-dot" />
          <span className="coming-soon-dot" />
        </div>
      </div>
    </div>
  );
}
