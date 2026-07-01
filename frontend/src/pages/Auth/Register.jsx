import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { registerAPI } from '../../api/auth';

export default function Register() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'Employee', department: '', phone: '',
  });
  const [loading, setLoading] = useState(false);
  const { login }  = useAuth();
  const navigate   = useNavigate();

  const handleChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password)
      return toast.error('Name, email and password are required');
    if (form.password.length < 6)
      return toast.error('Password must be at least 6 characters');

    setLoading(true);
    try {
      const { data } = await registerAPI(form);
      login(data);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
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
        padding: '2.5rem', width: '100%', maxWidth: 480,
        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>🏢</div>
          <h1 style={{ fontSize: 22, fontWeight: 800 }}>Create Account</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>
            Join Team Productivity Suite
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={rowStyle}>
            <Field label="Full Name" name="name" value={form.name} onChange={handleChange} placeholder="Yash Agarwal" />
            <Field label="Phone" name="phone" value={form.phone} onChange={handleChange} placeholder="+91 9999999999" />
          </div>
          <Field label="Email Address" name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@company.com" />
          <Field label="Password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="Min. 6 characters" />
          <div style={rowStyle}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Role</label>
              <select name="role" value={form.role} onChange={handleChange} style={inputStyle}>
                <option value="Employee">Employee</option>
                <option value="TeamLead">Team Lead</option>
                <option value="HR">HR / Manager</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
            <Field label="Department" name="department" value={form.department} onChange={handleChange} placeholder="Engineering" />
          </div>

          <button type="submit" disabled={loading} style={btnStyle}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: 14, color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

const Field = ({ label, name, type = 'text', value, onChange, placeholder }) => (
  <div style={{ flex: 1, marginBottom: '1rem' }}>
    <label style={labelStyle}>{label}</label>
    <input name={name} type={type} value={value} onChange={onChange}
      placeholder={placeholder} style={inputStyle} />
  </div>
);

const rowStyle    = { display: 'flex', gap: '1rem' };
const labelStyle  = { display: 'block', marginBottom: 6, fontSize: 13, fontWeight: 600 };
const inputStyle  = {
  width: '100%', padding: '0.7rem 1rem',
  border: '1px solid var(--border)', borderRadius: 8,
  fontSize: 14, background: 'var(--bg)',
  color: 'var(--text-primary)', boxSizing: 'border-box',
};
const btnStyle = {
  width: '100%', padding: '0.8rem', marginTop: '0.5rem',
  background: 'var(--primary)', color: '#fff',
  borderRadius: 8, fontSize: 15, fontWeight: 700,
};