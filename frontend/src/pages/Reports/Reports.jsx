import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import Layout  from '../../components/common/Layout';
import Loader  from '../../components/common/Loader';
import Modal   from '../../components/common/Modal';
import { getMyReportsAPI, submitReportAPI } from '../../api/reports';
import toast from 'react-hot-toast';
import { exportMyReportPDFAPI } from '../../api/reports';
import { downloadFile } from '../../utils/download';

const MOODS = ['Great','Good','Okay','Bad'];
const MOOD_EMOJI = { Great:'😄', Good:'🙂', Okay:'😐', Bad:'😞' };

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [avg,     setAvg]     = useState(0);
  const [loading, setLoading] = useState(true);
  const [showForm,setShowForm]= useState(false);
  const [form,    setForm]    = useState({ workSummary:'', tasksCompleted:0, hoursWorked:0, mood:'Good' });
  const month = new Date().toISOString().slice(0, 7);

  const loadReports = async () => {
    try {
      const { data } = await getMyReportsAPI(month);
      setReports(data.reports);
      setAvg(data.avgScore);
    } catch { toast.error('Failed to load reports'); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadReports(); }, []);

  const handleSubmit = async () => {
    if (!form.workSummary) return toast.error('Work summary is required');
    try {
      await submitReportAPI(form);
      toast.success('Report submitted!');
      setShowForm(false);
      loadReports();
    } catch { toast.error('Failed to submit report'); }
  };

  const chartData = [...reports].reverse().map(r => ({
    date:  r.date.slice(5),
    score: r.productivityScore,
    hours: r.hoursWorked,
  }));

  if (loading) return <Layout title="Reports"><Loader /></Layout>;

  return (
    <Layout title="Reports">
      {/* Header */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
        <div>
          <h2 style={{ fontSize:20, fontWeight:800 }}>My Reports — {month}</h2>
          <p style={{ color:'var(--text-secondary)', fontSize:14 }}>
            Avg Productivity Score: <strong style={{ color:'var(--primary)' }}>{avg}%</strong>
          </p>
        </div>
        <button onClick={() => setShowForm(true)} style={btnPrimary}>
          + Submit Today's Report
        </button>
      </div>
<div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem', flexWrap:'wrap', gap:'1rem' }}>
        <div>
          <h2 style={{ fontSize:20, fontWeight:800 }}>My Reports — {month}</h2>
          <p style={{ color:'var(--text-secondary)', fontSize:14 }}>
            Avg Productivity Score: <strong style={{ color:'var(--primary)' }}>{avg}%</strong>
          </p>
        </div>
        <div style={{ display:'flex', gap:'0.75rem' }}>
          <button
            onClick={async () => {
              try {
                const { data } = await exportMyReportPDFAPI(month);
                downloadFile(data, `my-report-${month}.pdf`);
              } catch {
                toast.error('Export failed');
              }
            }}
            style={{ padding:'0.6rem 1.25rem', background:'#ef4444', color:'#fff', borderRadius:8, fontWeight:700, fontSize:14, cursor:'pointer' }}
          >
            Export PDF
          </button>
          <button onClick={() => setShowForm(true)} style={btnPrimary}>
            + Submit Report
          </button>
        </div>
      </div>
      {/* Line Chart */}
      <div style={{ ...cardStyle, marginBottom:'1.5rem' }}>
        <h3 style={sectionTitle}>Productivity Trend</h3>
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="date" tick={{ fontSize:12 }} />
              <YAxis domain={[0,100]} tick={{ fontSize:12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={2} dot={{ r:4 }} name="Score" />
              <Line type="monotone" dataKey="hours" stroke="#22c55e" strokeWidth={2} dot={{ r:4 }} name="Hours" />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p style={{ color:'var(--text-secondary)', fontSize:14 }}>No data yet. Submit your first daily report!</p>
        )}
      </div>

      {/* Report Cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:'1rem' }}>
        {reports.map(r => (
          <div key={r._id} style={cardStyle}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'0.75rem' }}>
              <span style={{ fontWeight:700, fontSize:14 }}>{r.date}</span>
              <span style={{ fontSize:20 }}>{MOOD_EMOJI[r.mood]}</span>
            </div>
            <p style={{ fontSize:13, color:'var(--text-secondary)', marginBottom:'0.75rem', display:'-webkit-box', WebkitLineClamp:3, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
              {r.workSummary}
            </p>
            <div style={{ display:'flex', gap:'0.75rem' }}>
              <Stat label="Tasks" value={r.tasksCompleted} />
              <Stat label="Hours" value={r.hoursWorked} />
              <Stat label="Score" value={`${r.productivityScore}%`} color="var(--primary)" />
            </div>
          </div>
        ))}
      </div>

      {/* Submit Report Modal */}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Submit Daily Report">
        <div>
          <div style={{ marginBottom:'1rem' }}>
            <label style={labelStyle}>Work Summary *</label>
            <textarea value={form.workSummary} rows={4}
              onChange={e => setForm(p => ({ ...p, workSummary: e.target.value }))}
              placeholder="What did you work on today?"
              style={{ ...inputStyle, resize:'vertical' }} />
          </div>
          <div style={{ display:'flex', gap:'1rem', marginBottom:'1rem' }}>
            <div style={{ flex:1 }}>
              <label style={labelStyle}>Tasks Completed</label>
              <input type="number" min={0} value={form.tasksCompleted}
                onChange={e => setForm(p => ({ ...p, tasksCompleted: +e.target.value }))}
                style={inputStyle} />
            </div>
            <div style={{ flex:1 }}>
              <label style={labelStyle}>Hours Worked</label>
              <input type="number" min={0} max={24} step={0.5} value={form.hoursWorked}
                onChange={e => setForm(p => ({ ...p, hoursWorked: +e.target.value }))}
                style={inputStyle} />
            </div>
          </div>
          <div style={{ marginBottom:'1.25rem' }}>
            <label style={labelStyle}>How was your day?</label>
            <div style={{ display:'flex', gap:'0.5rem' }}>
              {MOODS.map(m => (
                <button key={m} onClick={() => setForm(p => ({ ...p, mood: m }))}
                  style={{
                    flex:1, padding:'0.6rem', borderRadius:8, fontSize:20,
                    border:`2px solid ${form.mood === m ? 'var(--primary)' : 'var(--border)'}`,
                    background: form.mood === m ? 'var(--primary)18' : 'var(--bg)',
                    cursor:'pointer',
                  }}>
                  {MOOD_EMOJI[m]}
                </button>
              ))}
            </div>
          </div>
          <button onClick={handleSubmit} style={{ ...btnPrimary, width:'100%', padding:'0.75rem' }}>
            Submit Report
          </button>
        </div>
      </Modal>
    </Layout>
  );
}

const Stat = ({ label, value, color }) => (
  <div style={{ flex:1, background:'var(--bg)', borderRadius:8, padding:'0.4rem 0.6rem', textAlign:'center' }}>
    <p style={{ fontSize:15, fontWeight:800, color: color || 'var(--text-primary)' }}>{value}</p>
    <p style={{ fontSize:11, color:'var(--text-secondary)' }}>{label}</p>
  </div>
);

const cardStyle    = { background:'var(--surface)', borderRadius:12, padding:'1.25rem', border:'1px solid var(--border)' };
const sectionTitle = { fontSize:15, fontWeight:700, marginBottom:'1rem' };
const btnPrimary   = { padding:'0.6rem 1.25rem', background:'var(--primary)', color:'#fff', borderRadius:8, fontWeight:700, fontSize:14, cursor:'pointer' };
const labelStyle   = { fontSize:13, fontWeight:600, display:'block', marginBottom:6 };
const inputStyle   = { width:'100%', padding:'0.6rem 0.9rem', border:'1px solid var(--border)', borderRadius:8, fontSize:13, background:'var(--bg)', color:'var(--text-primary)', boxSizing:'border-box' };