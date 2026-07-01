import { useEffect, useState } from 'react';
import Layout  from '../../components/common/Layout';
import Loader  from '../../components/common/Loader';
import Badge   from '../../components/common/Badge';
import { checkInAPI, checkOutAPI, breakInAPI, breakOutAPI, getTodayAPI, getMonthlyAPI } from '../../api/attendance';
import { formatTime, minutesToHours, getStatusColor } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function Attendance() {
  const [today,    setToday]    = useState(null);
  const [breaks,   setBreaks]   = useState([]);
  const [monthly,  setMonthly]  = useState({ records: [], summary: {} });
  const [loading,  setLoading]  = useState(true);
  const [actLoading, setActLoading] = useState('');
  const month = new Date().toISOString().slice(0, 7);

  const loadData = async () => {
    try {
      const [t, m] = await Promise.all([getTodayAPI(), getMonthlyAPI(month)]);
      setToday(t.data.attendance);
      setBreaks(t.data.breakLogs);
      setMonthly(m.data);
    } catch {
      toast.error('Failed to load attendance');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const action = async (fn, key) => {
    setActLoading(key);
    try {
      await fn();
      toast.success('Done!');
      await loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setActLoading('');
    }
  };

  const openBreak = breaks.find(b => !b.breakOut);
  const isOnBreak = !!openBreak;

  if (loading) return <Layout title="Attendance"><Loader /></Layout>;

  return (
    <Layout title="Attendance">
      {/* Action Buttons */}
      <div style={cardStyle}>
        <h2 style={sectionTitle}>Today — {new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</h2>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <ActionBtn
            label="Check In" emoji="🟢"
            disabled={!!today?.checkIn}
            loading={actLoading === 'in'}
            onClick={() => action(checkInAPI, 'in')}
            color="#22c55e"
          />
          <ActionBtn
            label="Check Out" emoji="🔴"
            disabled={!today?.checkIn || !!today?.checkOut}
            loading={actLoading === 'out'}
            onClick={() => action(checkOutAPI, 'out')}
            color="#ef4444"
          />
          <ActionBtn
            label={isOnBreak ? 'Break Out' : 'Break In'}
            emoji={isOnBreak ? '▶️' : '⏸️'}
            disabled={!today?.checkIn || !!today?.checkOut}
            loading={actLoading === 'break'}
            onClick={() => action(isOnBreak ? breakOutAPI : breakInAPI, 'break')}
            color="#f59e0b"
          />
        </div>

        {/* Today's summary */}
        <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
          <InfoItem label="Check In"     value={formatTime(today?.checkIn)} />
          <InfoItem label="Check Out"    value={formatTime(today?.checkOut)} />
          <InfoItem label="Working Hours" value={minutesToHours(today?.workingHours || 0)} />
          <InfoItem label="Break Time"   value={minutesToHours(today?.breakMinutes || 0)} />
          <InfoItem label="Status"       value={today ? <Badge label={today.status} color={getStatusColor(today.status)} /> : <Badge label="Not Checked In" color="#94a3b8" />} />
        </div>
      </div>

      {/* Break Logs */}
      {breaks.length > 0 && (
        <div style={{ ...cardStyle, marginTop: '1rem' }}>
          <h2 style={sectionTitle}>Break Logs</h2>
          <table style={tableStyle}>
            <thead>
              <tr>{['#','Break In','Break Out','Duration'].map(h => <th key={h} style={thStyle}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {breaks.map((b, i) => (
                <tr key={b._id}>
                  <td style={tdStyle}>{i + 1}</td>
                  <td style={tdStyle}>{formatTime(b.breakIn)}</td>
                  <td style={tdStyle}>{b.breakOut ? formatTime(b.breakOut) : <Badge label="On Break" color="#f59e0b" />}</td>
                  <td style={tdStyle}>{b.breakDuration ? `${b.breakDuration} min` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Monthly Summary */}
      <div style={{ ...cardStyle, marginTop: '1rem' }}>
        <h2 style={sectionTitle}>Monthly Summary — {month}</h2>
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <SummaryPill label="Present"  value={monthly.summary.present || 0}  color="#22c55e" />
          <SummaryPill label="Late"     value={monthly.summary.late || 0}     color="#f59e0b" />
          <SummaryPill label="Half Day" value={monthly.summary.halfDay || 0}  color="#0ea5e9" />
          <SummaryPill label="Absent"   value={monthly.summary.absent || 0}   color="#ef4444" />
          <SummaryPill label="Total Hours" value={minutesToHours(monthly.summary.totalWorkingHours || 0)} color="#4f46e5" />
        </div>

        {/* Calendar grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(120px,1fr))', gap: '0.5rem' }}>
          {monthly.records.map(r => (
            <div key={r._id} style={{
              borderRadius: 8, padding: '0.5rem 0.75rem',
              background: getStatusColor(r.status) + '15',
              border: `1px solid ${getStatusColor(r.status)}40`,
            }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-primary)' }}>{r.date.slice(8)}</p>
              <Badge label={r.status} color={getStatusColor(r.status)} />
              <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>{minutesToHours(r.workingHours)}</p>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}

const ActionBtn = ({ label, emoji, disabled, loading, onClick, color }) => (
  <button onClick={onClick} disabled={disabled || loading} style={{
    padding: '0.7rem 1.5rem', borderRadius: 8, fontWeight: 700, fontSize: 14,
    background: disabled ? 'var(--border)' : color, color: disabled ? 'var(--text-secondary)' : '#fff',
    cursor: disabled ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 6,
  }}>
    {emoji} {loading ? 'Wait...' : label}
  </button>
);

const InfoItem = ({ label, value }) => (
  <div>
    <p style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 2 }}>{label}</p>
    <p style={{ fontSize: 15, fontWeight: 600 }}>{value || '—'}</p>
  </div>
);

const SummaryPill = ({ label, value, color }) => (
  <div style={{ background: color + '15', border: `1px solid ${color}40`, borderRadius: 10, padding: '0.6rem 1.2rem', textAlign: 'center' }}>
    <p style={{ fontSize: 22, fontWeight: 800, color }}>{value}</p>
    <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{label}</p>
  </div>
);

const cardStyle    = { background: 'var(--surface)', borderRadius: 12, padding: '1.25rem', border: '1px solid var(--border)' };
const sectionTitle = { fontSize: 15, fontWeight: 700, marginBottom: '1rem' };
const tableStyle   = { width: '100%', borderCollapse: 'collapse', fontSize: 13 };
const thStyle      = { textAlign: 'left', padding: '0.6rem', borderBottom: '2px solid var(--border)', color: 'var(--text-secondary)', fontWeight: 600 };
const tdStyle      = { padding: '0.6rem', borderBottom: '1px solid var(--border)' };