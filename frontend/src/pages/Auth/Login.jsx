import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { loginAPI } from '../../api/auth';

export default function Login() {
  const [form, setForm]       = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login }  = useAuth();
  const navigate   = useNavigate();

  const handleChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password)
      return toast.error('Please fill in all fields');

    setLoading(true);
    try {
      const { data } = await loginAPI(form);
      login(data);
      toast.success(`Welcome back, ${data.name}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #4f46e5 0%, #0ea5e9 100%)',
      padding: '1rem',
    }}>
      <div style={{
        background: 'var(--surface)', borderRadius: 16,
        padding: '2.5rem', width: '100%', maxWidth: 420,
        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>🏢</div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)' }}>
            Team Productivity Suite
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 6, fontSize: 14 }}>
            Sign in to your account
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={labelStyle}>Email Address</label>
            <input
              name="email" type="email"
              value={form.email} onChange={handleChange}
              placeholder="you@company.com"
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={labelStyle}>Password</label>
            <input
              name="password" type="password"
              value={form.password} onChange={handleChange}
              placeholder="••••••••"
              style={inputStyle}
            />
          </div>

          <button type="submit" disabled={loading} style={btnStyle}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: 14, color: 'var(--text-secondary)' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}

const labelStyle = {
  display: 'block', marginBottom: 6,
  fontSize: 13, fontWeight: 600, color: 'var(--text-primary)',
};

const inputStyle = {
  width: '100%', padding: '0.7rem 1rem',
  border: '1px solid var(--border)', borderRadius: 8,
  fontSize: 14, color: 'var(--text-primary)',
  background: 'var(--bg)', boxSizing: 'border-box',
};

const btnStyle = {
  width: '100%', padding: '0.8rem',
  background: 'var(--primary)', color: '#fff',
  borderRadius: 8, fontSize: 15, fontWeight: 700,
  opacity: 1, transition: 'opacity 0.2s',
};