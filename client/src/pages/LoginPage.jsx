import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signIn(form);
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-wrap">
      <div className="auth-aside">
        <p className="eyebrow">WELCOME BACK</p>
        <h1>Pick up where you left off.</h1>
        <p>Sign in to continue to the fictional demo election.</p>
      </div>
      <form className="form-card" onSubmit={submit}>
        <p className="eyebrow">YOUR ACCOUNT</p>
        <h2>Sign in</h2>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <label>Email address<input type="email" autoComplete="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
        <label>Password<input type="password" autoComplete="current-password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label>
        <button className="button button-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="form-footnote">New to the demo? <Link to="/register">Create an account</Link></p>
      </form>
    </section>
  );
}
