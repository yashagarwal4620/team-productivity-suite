import { useEffect, useState } from 'react';
import Layout  from '../../components/common/Layout';
import Loader  from '../../components/common/Loader';
import Badge   from '../../components/common/Badge';
import Modal   from '../../components/common/Modal';
import { getAllUsersAPI, updateUserAPI, deleteUserAPI } from '../../api/users';
import { getAllAttendanceAPI } from '../../api/attendance';
import { getRoleColor, formatDateTime } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { exportAttendancePDFAPI, exportAttendanceExcelAPI } from '../../api/reports';
import { downloadFile } from '../../utils/download';

const ROLES = ['Employee','TeamLead','HR','Admin'];

export default function Admin() {
  const [tab,       setTab]       = useState('users');
  const [users,     setUsers]     = useState([]);
  const [attendance,setAttendance]= useState([]);
  const [loading,   setLoading]   = useState(true);
  const [editUser,  setEditUser]  = useState(null);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const load = async () => {
      try {
        const [u, a] = await Promise.all([getAllUsersAPI(), getAllAttendanceAPI(today)]);
        setUsers(u.data);
        setAttendance(a.data);
      } catch { toast.error('Failed to load admin data'); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const handleUpdate = async () => {
    try {
      await updateUserAPI(editUser._id, { role: editUser.role, isActive: editUser.isActive, department: editUser.department });
      toast.success('User updated');
      setEditUser(null);
      const { data } = await getAllUsersAPI();
      setUsers(data);
    } catch { toast.error('Update failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user permanently?')) return;
    try {
      await deleteUserAPI(id);
      toast.success('User deleted');
      setUsers(prev => prev.filter(u => u._id !== id));
    } catch { toast.error('Delete failed'); }
  };

  if (loading) return <Layout title="Admin Panel"><Loader /></Layout>;

  return (
    <Layout title="Admin Panel">
      {/* Summary Cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:'1rem', marginBottom:'1.5rem' }}>
        {[
          { label:'Total Users',    value: users.length,                              icon:'👥' },
          { label:'Active Users',   value: users.filter(u => u.isActive).length,      icon:'✅' },
          { label:'Present Today',  value: attendance.length,                         icon:'📍' },
          { label:'Admins',         value: users.filter(u => u.role==='Admin').length, icon:'🛡️' },
        ].map(c => (
          <div key={c.label} style={{ ...cardStyle, textAlign:'center' }}>
            <div style={{ fontSize:28, marginBottom:4 }}>{c.icon}</div>
            <p style={{ fontSize:26, fontWeight:800, color:'var(--primary)' }}>{c.value}</p>
            <p style={{ fontSize:12, color:'var(--text-secondary)' }}>{c.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', gap:'0.5rem', marginBottom:'1rem' }}>
        {['users','attendance'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding:'0.5rem 1.25rem', borderRadius:20, fontWeight:600, fontSize:13,
            background: tab===t ? 'var(--primary)' : 'var(--border)',
            color: tab===t ? '#fff' : 'var(--text-secondary)',
            cursor:'pointer',
          }}>
            {t === 'users' ? '👥 Users' : '📍 Today\'s Attendance'}
          </button>
        ))}
      </div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem', flexWrap:'wrap', gap:'0.75rem' }}>
        <div style={{ display:'flex', gap:'0.5rem' }}>
          {['users','attendance'].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding:'0.5rem 1.25rem', borderRadius:20, fontWeight:600, fontSize:13,
              background: tab===t ? 'var(--primary)' : 'var(--border)',
              color: tab===t ? '#fff' : 'var(--text-secondary)',
              cursor:'pointer',
            }}>
              {t === 'users' ? 'Users' : "Today's Attendance"}
            </button>
          ))}
        </div>
        {tab === 'attendance' && (
          <div style={{ display:'flex', gap:'0.5rem' }}>
            <button
              onClick={async () => {
                try {
                  const { data } = await exportAttendancePDFAPI(today.slice(0,7));
                  downloadFile(data, `attendance-${today.slice(0,7)}.pdf`);
                } catch { toast.error('Export failed'); }
              }}
              style={{ padding:'0.5rem 1rem', background:'#ef4444', color:'#fff', borderRadius:8, fontWeight:600, fontSize:13, cursor:'pointer' }}
            >
              Export PDF
            </button>
            <button
              onClick={async () => {
                try {
                  const { data } = await exportAttendanceExcelAPI(today.slice(0,7));
                  downloadFile(data, `attendance-${today.slice(0,7)}.xlsx`);
                } catch { toast.error('Export failed'); }
              }}
              style={{ padding:'0.5rem 1rem', background:'#22c55e', color:'#fff', borderRadius:8, fontWeight:600, fontSize:13, cursor:'pointer' }}
            >
              Export Excel
            </button>
          </div>
        )}
      </div>

      {/* Users Table */}
      {tab === 'users' && (
        <div style={cardStyle}>
          <table style={tableStyle}>
            <thead>
              <tr>{['Name','Email','Role','Department','Status','Joined','Actions'].map(h =>
                <th key={h} style={thStyle}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td style={tdStyle}>
                    <div style={{ display:'flex', alignItems:'center', gap:'0.5rem' }}>
                      <div style={{ width:32, height:32, borderRadius:'50%', background:'var(--primary)', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:13, flexShrink:0 }}>
                        {u.name[0].toUpperCase()}
                      </div>
                      <span style={{ fontWeight:600, fontSize:14 }}>{u.name}</span>
                    </div>
                  </td>
                  <td style={tdStyle}><span style={{ fontSize:13, color:'var(--text-secondary)' }}>{u.email}</span></td>
                  <td style={tdStyle}><Badge label={u.role} color={getRoleColor(u.role)} /></td>
                  <td style={tdStyle}><span style={{ fontSize:13 }}>{u.department || '—'}</span></td>
                  <td style={tdStyle}><Badge label={u.isActive ? 'Active' : 'Inactive'} color={u.isActive ? '#22c55e' : '#ef4444'} /></td>
                  <td style={tdStyle}><span style={{ fontSize:12, color:'var(--text-secondary)' }}>{formatDateTime(u.createdAt)}</span></td>
                  <td style={tdStyle}>
                    <div style={{ display:'flex', gap:'0.4rem' }}>
                      <button onClick={() => setEditUser({ ...u })} style={{ padding:'4px 10px', borderRadius:6, background:'var(--primary)20', color:'var(--primary)', fontWeight:600, fontSize:12, cursor:'pointer' }}>Edit</button>
                      <button onClick={() => handleDelete(u._id)} style={{ padding:'4px 10px', borderRadius:6, background:'#ef444420', color:'#ef4444', fontWeight:600, fontSize:12, cursor:'pointer' }}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Attendance Table */}
      {tab === 'attendance' && (
        <div style={cardStyle}>
          <h3 style={{ fontSize:15, fontWeight:700, marginBottom:'1rem' }}>Attendance for {today}</h3>
          {attendance.length === 0 ? (
            <p style={{ color:'var(--text-secondary)', fontSize:14 }}>No check-ins yet today.</p>
          ) : (
            <table style={tableStyle}>
              <thead>
                <tr>{['Employee','Department','Check In','Check Out','Status','Hours'].map(h =>
                  <th key={h} style={thStyle}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {attendance.map(a => (
                  <tr key={a._id}>
                    <td style={tdStyle}><span style={{ fontWeight:600, fontSize:14 }}>{a.user?.name}</span></td>
                    <td style={tdStyle}><span style={{ fontSize:13, color:'var(--text-secondary)' }}>{a.user?.department || '—'}</span></td>
                    <td style={tdStyle}><span style={{ fontSize:13 }}>{a.checkIn ? new Date(a.checkIn).toLocaleTimeString() : '—'}</span></td>
                    <td style={tdStyle}><span style={{ fontSize:13 }}>{a.checkOut ? new Date(a.checkOut).toLocaleTimeString() : '—'}</span></td>
                    <td style={tdStyle}><Badge label={a.status} color={a.isLate ? '#f59e0b' : '#22c55e'} /></td>
                    <td style={tdStyle}><span style={{ fontSize:13 }}>{Math.floor(a.workingHours/60)}h {a.workingHours%60}m</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Edit User Modal */}
      <Modal isOpen={!!editUser} onClose={() => setEditUser(null)} title="Edit User">
        {editUser && (
          <div>
            <p style={{ fontWeight:700, marginBottom:'1rem' }}>{editUser.name} — {editUser.email}</p>
            <div style={{ marginBottom:'1rem' }}>
              <label style={labelStyle}>Role</label>
              <select value={editUser.role} onChange={e => setEditUser(p => ({ ...p, role: e.target.value }))} style={inputStyle}>
                {ROLES.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div style={{ marginBottom:'1rem' }}>
              <label style={labelStyle}>Department</label>
              <input value={editUser.department || ''} onChange={e => setEditUser(p => ({ ...p, department: e.target.value }))} style={inputStyle} />
            </div>
            <div style={{ marginBottom:'1.25rem' }}>
              <label style={labelStyle}>Status</label>
              <select value={editUser.isActive ? 'Active' : 'Inactive'}
                onChange={e => setEditUser(p => ({ ...p, isActive: e.target.value === 'Active' }))}
                style={inputStyle}>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
            <button onClick={handleUpdate} style={{ ...btnPrimary, width:'100%', padding:'0.75rem' }}>
              Save Changes
            </button>
          </div>
        )}
      </Modal>
    </Layout>
  );
}

const cardStyle  = { background:'var(--surface)', borderRadius:12, padding:'1.25rem', border:'1px solid var(--border)' };
const tableStyle = { width:'100%', borderCollapse:'collapse', fontSize:13 };
const thStyle    = { textAlign:'left', padding:'0.6rem', borderBottom:'2px solid var(--border)', color:'var(--text-secondary)', fontWeight:600 };
const tdStyle    = { padding:'0.65rem 0.6rem', borderBottom:'1px solid var(--border)' };
const btnPrimary = { padding:'0.6rem 1.25rem', background:'var(--primary)', color:'#fff', borderRadius:8, fontWeight:700, fontSize:14, cursor:'pointer' };
const labelStyle = { fontSize:13, fontWeight:600, display:'block', marginBottom:6 };
const inputStyle = { width:'100%', padding:'0.6rem 0.9rem', border:'1px solid var(--border)', borderRadius:8, fontSize:13, background:'var(--bg)', color:'var(--text-primary)', boxSizing:'border-box' };