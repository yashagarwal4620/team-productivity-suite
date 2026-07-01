const StatCard = ({ title, value, icon, color = 'var(--primary)', subtitle }) => (
  <div style={{
    background: 'var(--surface)', borderRadius: 12,
    padding: '1.5rem', border: '1px solid var(--border)',
    display: 'flex', alignItems: 'center', gap: '1rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
  }}>
    <div style={{
      width: 52, height: 52, borderRadius: 12,
      background: color + '18',
      display: 'flex', alignItems: 'center',
      justifyContent: 'center', fontSize: 24, flexShrink: 0,
    }}>
      {icon}
    </div>
    <div>
      <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>{title}</p>
      <p style={{ fontSize: 26, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1 }}>{value}</p>
      {subtitle && <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{subtitle}</p>}
    </div>
  </div>
);

export default StatCard;