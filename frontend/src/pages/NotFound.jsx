import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--bg)',
      textAlign: 'center',
      padding: '2rem',
    }}>
      <p style={{ fontSize: 80, fontWeight: 800, color: 'var(--primary)', marginBottom: 16 }}>404</p>
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Page Not Found</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        The page you are looking for does not exist.
      </p>
      <button
        onClick={() => navigate('/dashboard')}
        style={{
          padding: '0.75rem 2rem',
          background: 'var(--primary)',
          color: '#fff',
          borderRadius: 8,
          fontWeight: 700,
          fontSize: 15,
          cursor: 'pointer',
        }}
      >
        Back to Dashboard
      </button>
    </div>
  );
}