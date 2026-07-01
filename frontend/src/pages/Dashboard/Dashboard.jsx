import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import Layout   from '../../components/common/Layout';
import StatCard from '../../components/common/StatCard';
import Loader   from '../../components/common/Loader';
import { getDashboardAPI, getMyReportsAPI } from '../../api/reports';
import { minutesToHours } from '../../utils/helpers';

const COLORS = ['#4f46e5', '#22c55e'];

const defaultStats = {
  totalTasks: 0,
  completedTasks: 0,
  pendingTasks: 0,
  completionRate: 0,
  avgProductivity: 0,
  todayCheckedIn: false,
  todayCheckedOut: false,
  workingHoursToday: 0,
};

export default function Dashboard() {
  const [stats,   setStats]   = useState(defaultStats);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const month = new Date().toISOString().slice(0, 7);
        const [s, r] = await Promise.all([
          getDashboardAPI(),
          getMyReportsAPI(month),
        ]);
        if (s && s.data) setStats(s.data);
        if (r && r.data && r.data.reports) {
          setReports(r.data.reports.slice(0, 7).reverse());
        }
      } catch (err) {
        console.error('Dashboard load error:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <Layout title="Dashboard">
        <Loader />
      </Layout>
    );
  }

  const pieData = [
    { name: 'Completed', value: stats.completedTasks || 0 },
    { name: 'Pending',   value: stats.pendingTasks   || 0 },
  ];

  const barData = reports.map(function(r) {
    return {
      date:  r.date.slice(5),
      score: r.productivityScore,
      hours: r.hoursWorked,
    };
  });

  return (
    <Layout title="Dashboard">

      <div style={gridStyle}>
        <StatCard
          title="Total Tasks"
          value={stats.totalTasks}
          icon="Tasks"
          color="#4f46e5"
          subtitle={stats.completionRate + '% completion rate'}
        />
        <StatCard
          title="Completed"
          value={stats.completedTasks}
          icon="Done"
          color="#22c55e"
        />
        <StatCard
          title="Pending"
          value={stats.pendingTasks}
          icon="Pending"
          color="#f59e0b"
        />
        <StatCard
          title="Avg Productivity"
          value={stats.avgProductivity + '%'}
          icon="Score"
          color="#0ea5e9"
          subtitle="This month"
        />
      </div>

      <div style={Object.assign({}, cardStyle, { marginBottom: '1.5rem' })}>
        <h2 style={sectionTitle}>Today Attendance</h2>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <StatusPill
            label={stats.todayCheckedIn ? 'Checked In' : 'Not Checked In'}
            color={stats.todayCheckedIn ? '#22c55e' : '#ef4444'}
          />
          <StatusPill
            label={stats.todayCheckedOut ? 'Checked Out' : 'Not Checked Out'}
            color={stats.todayCheckedOut ? '#22c55e' : '#94a3b8'}
          />
          <StatusPill
            label={'Working: ' + minutesToHours(stats.workingHoursToday || 0)}
            color="#4f46e5"
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>

        <div style={cardStyle}>
          <h2 style={sectionTitle}>Weekly Productivity</h2>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={barData}>
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="score" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
              <p>No data yet. Submit daily reports to see analytics.</p>
            </div>
          )}
        </div>

        <div style={cardStyle}>
          <h2 style={sectionTitle}>Task Status</h2>
          {stats.totalTasks > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  dataKey="value"
                >
                  {pieData.map(function(entry, i) {
                    return <Cell key={i} fill={COLORS[i]} />;
                  })}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
              <p>No tasks assigned yet.</p>
            </div>
          )}
        </div>

      </div>

    </Layout>
  );
}

function StatusPill(props) {
  return (
    <span style={{
      padding: '6px 14px',
      borderRadius: 20,
      fontSize: 13,
      fontWeight: 600,
      background: props.color + '18',
      color: props.color,
    }}>
      {props.label}
    </span>
  );
}

var gridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: '1rem',
  marginBottom: '1.5rem',
};

var cardStyle = {
  background: 'var(--surface)',
  borderRadius: 12,
  padding: '1.25rem',
  border: '1px solid var(--border)',
};

var sectionTitle = {
  fontSize: 15,
  fontWeight: 700,
  marginBottom: '1rem',
  color: 'var(--text-primary)',
};