import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  MdDashboard, MdAccessTime, MdTask, MdBarChart,
  MdAdminPanelSettings, MdPerson, MdLogout, MdMenu,
} from 'react-icons/md';
import { useState } from 'react';

const navItems = [
  { path: '/dashboard',  label: 'Dashboard',  icon: <MdDashboard />,         roles: ['Admin','HR','TeamLead','Employee'] },
  { path: '/attendance', label: 'Attendance', icon: <MdAccessTime />,        roles: ['Admin','HR','TeamLead','Employee'] },
  { path: '/tasks',      label: 'Tasks',      icon: <MdTask />,              roles: ['Admin','HR','TeamLead','Employee'] },
  { path: '/reports',    label: 'Reports',    icon: <MdBarChart />,          roles: ['Admin','HR','TeamLead','Employee'] },
  { path: '/admin',      label: 'Admin Panel',icon: <MdAdminPanelSettings />,roles: ['Admin','HR'] },
  { path: '/profile',    label: 'Profile',    icon: <MdPerson />,            roles: ['Admin','HR','TeamLead','Employee'] },
];

const Sidebar = () => {
  const { userInfo, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const allowed = navItems.filter(item => item.roles.includes(userInfo?.role));

  return (
    <aside style={{
      width: collapsed ? 64 : 'var(--sidebar-width)',
      minHeight: '100vh',
      background: '#1e293b',
      display: 'flex', flexDirection: 'column',
      transition: 'width 0.25s ease',
      flexShrink: 0,
      position: 'sticky', top: 0, height: '100vh',
    }}>
      {/* Header */}
      <div style={{
        padding: '1.25rem 1rem',
        display: 'flex', alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'space-between',
        borderBottom: '1px solid #334155',
      }}>
        {!collapsed && (
          <span style={{ color: '#fff', fontWeight: 700, fontSize: 15, whiteSpace: 'nowrap' }}>
            🏢 TPS
          </span>
        )}
        <button onClick={() => setCollapsed(!collapsed)} style={{
          background: 'none', color: '#94a3b8', fontSize: 20,
        }}>
          <MdMenu />
        </button>
      </div>

      {/* User info */}
      {!collapsed && (
        <div style={{
          padding: '1rem', borderBottom: '1px solid #334155',
          display: 'flex', alignItems: 'center', gap: '0.75rem',
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'var(--primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 700, fontSize: 14, flexShrink: 0,
          }}>
            {userInfo?.name?.[0]?.toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <p style={{ color: '#fff', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {userInfo?.name}
            </p>
            <p style={{ color: '#94a3b8', fontSize: 11 }}>{userInfo?.role}</p>
          </div>
        </div>
      )}

      {/* Nav Links */}
      <nav style={{ flex: 1, padding: '0.75rem 0.5rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
        {allowed.map(item => (
          <NavLink key={item.path} to={item.path} style={({ isActive }) => ({
            display: 'flex', alignItems: 'center',
            gap: collapsed ? 0 : '0.75rem',
            justifyContent: collapsed ? 'center' : 'flex-start',
            padding: collapsed ? '0.75rem' : '0.7rem 1rem',
            borderRadius: 8, textDecoration: 'none',
            color: isActive ? '#fff' : '#94a3b8',
            background: isActive ? 'var(--primary)' : 'transparent',
            fontSize: 20, fontWeight: 500,
            transition: 'all 0.15s',
          })}>
            {item.icon}
            {!collapsed && <span style={{ fontSize: 14 }}>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div style={{ padding: '0.75rem 0.5rem', borderTop: '1px solid #334155' }}>
        <button onClick={handleLogout} style={{
          width: '100%', display: 'flex', alignItems: 'center',
          gap: collapsed ? 0 : '0.75rem',
          justifyContent: collapsed ? 'center' : 'flex-start',
          padding: collapsed ? '0.75rem' : '0.7rem 1rem',
          borderRadius: 8, background: 'none',
          color: '#f87171', fontSize: 20,
        }}>
          <MdLogout />
          {!collapsed && <span style={{ fontSize: 14 }}>Logout</span>}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;