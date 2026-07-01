import { useState } from 'react';
import Layout  from '../../components/common/Layout';
import { useAuth } from '../../context/AuthContext';
import { updateProfileAPI } from '../../api/auth';
import { getRoleColor } from '../../utils/helpers';
import Badge   from '../../components/common/Badge';
import toast   from 'react-hot-toast';

export default function Profile() {
  const { userInfo, login } = useAuth();
  const [form, setForm] = useState({
    name:       userInfo?.name       || '',
    phone:      userInfo?.phone      || '',
    department: userInfo?.department || '',
    password:   '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password && form.password !== form.confirmPassword)
      return toast.error('Passwords do not match');
    if (form.password && form.password.length < 6)
      return toast.error('Password must be at least 6 characters');

    setLoading(true);
    try {
      const payload = { name: form.name, phone: form.phone, department: form.department };
      if (form.password) payload.password = form.password;
      const { data } = await updateProfileAPI(payload);
      login({ ...data, token: data.token || userInfo.token });
      toast.success('Profile updated successfully!');
      setForm(prev => ({ ...prev, password: '', confirmPassword: '' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="My Profile">
      <div style={{ maxWidth: 640, margin: '0 auto' }}>
        {/* Avatar Card */}
        <div style={{ ...cardStyle, textAlign: 'center', marginBottom: '1.5rem', padding: '2.5rem' }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            background: 'var(--primary)', color: '#fff',
            fontSize: 32, fontWeight: 800,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1rem',
          }}>
            {userInfo?.name?.[0]?.toUpperCase()}
          </div>
          <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>{userInfo?.name}</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>{userInfo?.email}</p>
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
            <Badge label={userInfo?.role}       color={getRoleColor(userInfo?.role)} />
            {userInfo?.department && <Badge label={userInfo.department} color="#0ea5e9" />}
          </div>
        </div>

        {/* Edit Form */}
        <div style={cardStyle}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: '1.5rem' }}>Edit Profile</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <Field label="Full Name"   name="name"       value={form.name}       onChange={handleChange} />
              <Field label="Phone"       name="phone"      value={form.phone}      onChange={handleChange} />
              <Field label="Department"  name="department" value={form.department} onChange={handleChange} />
              <div>
                <label style={labelStyle}>Email (read-only)</label>
                <input value={userInfo?.email} readOnly style={{ ...inputStyle, opacity: 0.6 }} />
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '1.5rem 0' }} />
            <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: '1rem', color: 'var(--text-secondary)' }}>
              Change Password (leave blank to keep current)
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              <Field label="New Password"     name="password"        type="password" value={form.password}        onChange={handleChange} placeholder="Min. 6 characters" />
              <Field label="Confirm Password" name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} placeholder="Repeat password" />
            </div>

            <button type="submit" disabled={loading} style={{ ...btnPrimary, padding: '0.75rem 2rem' }}>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
}

const Field = ({ label, name, type = 'text', value, onChange, placeholder }) => (
  <div>
    <label style={labelStyle}>{label}</label>
    <input name={name} type={type} value={value} onChange={onChange}
      placeholder={placeholder} style={inputStyle} />
  </div>
);

const cardStyle  = { background: 'var(--surface)', borderRadius: 12, padding: '1.5rem', border: '1px solid var(--border)' };
const btnPrimary = { background: 'var(--primary)', color: '#fff', borderRadius: 8, fontWeight: 700, fontSize: 14, cursor: 'pointer' };
const labelStyle = { fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 };
const inputStyle = { width: '100%', padding: '0.6rem 0.9rem', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13, background: 'var(--bg)', color: 'var(--text-primary)', boxSizing: 'border-box' };