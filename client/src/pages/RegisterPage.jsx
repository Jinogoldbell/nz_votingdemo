import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const initialForm = {
  fullName: '', email: '', password: '', confirmPassword: '', dateOfBirth: '',
};

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await register(form);
      navigate('/');
    } catch (requestError) {
      setError(requestError.details?.map((item) => item.message).join('. ') || requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-wrap">
      <div className="auth-aside">
        <p className="eyebrow">JOIN THE DEMO</p>
        <h1>Make a practice vote.</h1>
        <p>Create a demo account with fictional data. This is not a voter registration service.</p>
        <div className="notice-box">Demo eligibility rule: 18 years or older. No real identity verification takes place.</div>
      </div>
      <form className="form-card" onSubmit={submit}>
        <p className="eyebrow">GET STARTED</p>
        <h2>Create account</h2>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <label>Full name<input autoComplete="name" minLength="2" maxLength="100" required value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} /></label>
        <label>Email address<input type="email" autoComplete="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
        <label>Date of birth<input type="date" required max={new Date().toISOString().slice(0, 10)} value={form.dateOfBirth} onChange={(event) => setForm({ ...form, dateOfBirth: event.target.value })} /></label>
        <label>Password <span className="field-hint">8+ characters, upper/lowercase and a number</span><input type="password" autoComplete="new-password" minLength="8" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label>
        <label>Confirm password<input type="password" autoComplete="new-password" required value={form.confirmPassword} onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })} /></label>
        <button className="button button-full" disabled={busy}>{busy ? 'Creating account…' : 'Create demo account'}</button>
        <p className="form-footnote">Already registered? <Link to="/login">Sign in</Link></p>
      </form>
    </section>
  );
}
