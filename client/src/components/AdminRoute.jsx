import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="loading">Checking your session…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') {
    return <div className="narrow-content"><div className="alert alert-error" role="alert">Administrator access is required.</div></div>;
  }
  return children;
}
