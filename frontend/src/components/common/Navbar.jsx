import { useState } from 'react';
import { useAuth }   from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';

export default function Navbar({ title }) {
  const { userInfo }                            = useAuth();
  const { notifications, unreadCount, markAllRead } = useSocket();
  const [showNotifs, setShowNotifs]             = useState(false);

  const toggleNotifs = () => {
    setShowNotifs(prev => !prev);
    if (!showNotifs) markAllRead();
  };

  return (
    <header style={{
      height: 60, background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 1.5rem',
      position: 'sticky', top: 0, zIndex: 100,
    }}>
      <h1 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>
        {title}
      </h1>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>

        {/* Notification Bell */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={toggleNotifs}
            style={{
              background: 'none', fontSize: 22,
              color: 'var(--text-secondary)', position: 'relative',
              cursor: 'pointer',
            }}
          >
            🔔
            {unreadCount > 0 && (
              <span style={{
                position: 'absolute', top: -4, right: -4,
                width: 18, height: 18, borderRadius: '50%',
                background: 'var(--danger)', color: '#fff',
                fontSize: 10, fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Notification Dropdown */}
          {showNotifs && (
            <div style={{
              position: 'absolute', right: 0, top: '110%',
              width: 320, maxHeight: 400, overflowY: 'auto',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 12,
              boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
              zIndex: 200,
            }}>
              <div style={{
                padding: '0.75rem 1rem',
                borderBottom: '1px solid var(--border)',
                fontWeight: 700, fontSize: 14,
              }}>
                Notifications
              </div>
              {notifications.length === 0 ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: 13 }}>
                  No notifications yet
                </div>
              ) : (
                notifications.map(n => (
                  <div key={n.id} style={{
                    padding: '0.75rem 1rem',
                    borderBottom: '1px solid var(--border)',
                    background: n.read ? 'transparent' : 'var(--primary)08',
                  }}>
                    <p style={{ fontSize: 13, marginBottom: 2 }}>{n.message}</p>
                    <p style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{n.time}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Avatar */}
        <div style={{
          width: 34, height: 34, borderRadius: '50%',
          background: 'var(--primary)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontWeight: 700, fontSize: 14,
        }}>
          {userInfo?.name?.[0]?.toUpperCase()}
        </div>

        {/* Name + Role */}
        <div style={{ display: 'none' }}>
          <p style={{ fontSize: 13, fontWeight: 600 }}>{userInfo?.name}</p>
          <p style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{userInfo?.role}</p>
        </div>

      </div>
    </header>
  );
}