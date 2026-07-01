const Badge = ({ label, color = '#64748b' }) => (
  <span style={{
    display: 'inline-block',
    padding: '2px 10px',
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 600,
    background: color + '20',
    color: color,
    border: `1px solid ${color}40`,
  }}>
    {label}
  </span>
);

export default Badge;