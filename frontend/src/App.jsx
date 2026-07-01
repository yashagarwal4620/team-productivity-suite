import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import NotFound from './pages/NotFound';

// Auth Pages
import Login    from './pages/Auth/Login';
import Register from './pages/Auth/Register';

// App Pages
import Dashboard from './pages/Dashboard/Dashboard';
import Attendance from './pages/Attendance/Attendance';
import Tasks      from './pages/Tasks/Tasks';
import Reports    from './pages/Reports/Reports';
import Admin      from './pages/Admin/Admin';
import Profile    from './pages/Profile/Profile';

// Protected route wrapper
const ProtectedRoute = ({ children, roles }) => {
  const { userInfo } = useAuth();
  if (!userInfo) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(userInfo.role)) return <Navigate to="/dashboard" replace />;
  return children;
};

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login"    element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected — all roles */}
      <Route path="/dashboard"  element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/attendance" element={<ProtectedRoute><Attendance /></ProtectedRoute>} />
      <Route path="/tasks"      element={<ProtectedRoute><Tasks /></ProtectedRoute>} />
      <Route path="/reports"    element={<ProtectedRoute><Reports /></ProtectedRoute>} />
      <Route path="/profile"    element={<ProtectedRoute><Profile /></ProtectedRoute>} />

      {/* Admin only */}
      <Route path="/admin" element={
        <ProtectedRoute roles={['Admin','HR']}>
          <Admin />
        </ProtectedRoute>
      } />

     {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
  