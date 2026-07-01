import { format, formatDistanceToNow } from 'date-fns';

export const formatDate = (date) =>
  date ? format(new Date(date), 'dd MMM yyyy') : '—';

export const formatDateTime = (date) =>
  date ? format(new Date(date), 'dd MMM yyyy, hh:mm a') : '—';

export const formatTime = (date) =>
  date ? format(new Date(date), 'hh:mm a') : '—';

export const timeAgo = (date) =>
  date ? formatDistanceToNow(new Date(date), { addSuffix: true }) : '—';

export const minutesToHours = (mins) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m}m`;
};

export const getStatusColor = (status) => {
  const map = {
    'Todo':        '#64748b',
    'In Progress': '#f59e0b',
    'Review':      '#0ea5e9',
    'Completed':   '#22c55e',
    'Present':     '#22c55e',
    'Late':        '#f59e0b',
    'Absent':      '#ef4444',
    'Half-Day':    '#0ea5e9',
  };
  return map[status] || '#64748b';
};

export const getPriorityColor = (priority) => {
  const map = {
    'Low':      '#22c55e',
    'Medium':   '#f59e0b',
    'High':     '#ef4444',
    'Critical': '#7c3aed',
  };
  return map[priority] || '#64748b';
};

export const getRoleColor = (role) => {
  const map = {
    'Admin':    '#7c3aed',
    'HR':       '#0ea5e9',
    'TeamLead': '#f59e0b',
    'Employee': '#22c55e',
  };
  return map[role] || '#64748b';
};