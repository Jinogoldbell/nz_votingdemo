import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function MainLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    try {
      await signOut();
      navigate('/');
    } catch (error) {
      console.error('Could not sign out:', error);
    }
  }

  return (
    <>
      <div className="demo-banner">
        Educational demonstration only · Fictional parties and results · Not an official election
      </div>
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Vote NZ Demo home">
          <span className="brand-mark">V</span>
          <span>Vote NZ <span className="brand-light">Demo</span></span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/">Overview</NavLink>
          {user ? (
            <>
              {user.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
              <span className="nav-greeting">Kia ora, {user.fullName.split(' ')[0]}</span>
              <button className="nav-button" onClick={handleSignOut}>Sign out</button>
            </>
          ) : (
            <>
              <NavLink to="/login">Sign in</NavLink>
              <Link className="button button-small" to="/register">Create account</Link>
            </>
          )}
        </nav>
      </header>
      <main className="main-content"><Outlet /></main>
      <footer className="site-footer">
        <span>Vote NZ Demo</span>
        <span>A fictional learning project. Never use for a real election.</span>
      </footer>
    </>
  );
}
