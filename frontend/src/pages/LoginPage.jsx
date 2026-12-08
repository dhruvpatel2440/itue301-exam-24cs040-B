import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, token, role } = useAuth();
  const navigate = useNavigate();
  const [register, setRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  if (token) return <Navigate to={role === 'doctor' ? '/doctor' : '/book'} replace />;
  function change(event) { setForm({ ...form, [event.target.name]: event.target.value }); }
  async function submit(event) {
    event.preventDefault(); setLoading(true); setError(''); setMessage('');
    try {
      if (register) {
        const data = await api('/auth/register', { method: 'POST', body: form });
        setMessage(data.message); setRegister(false);
      } else {
        const data = await api('/auth/login', { method: 'POST', body: { email: form.email, password: form.password } });
        login(data); navigate(data.user.role === 'doctor' ? '/doctor' : '/book');
      }
    } catch (err) { setError(err.message || 'Unable to connect. Please try again.'); }
    finally { setLoading(false); }
  }
  return <section className="login-layout"><div className="welcome">
    <p className="eyebrow caption-3">YOUR NEXT VISIT, ORGANIZED</p>
    <h1 className="heading-2">A little less waiting.<br />A little more care.</h1>
    <p className="body-3 intro">Choose your doctor, find a morning slot and keep your appointments in one place.</p>
    <div className="welcome-steps"><p><span>01</span>Choose your doctor</p><p><span>02</span>Book in person or by video</p><p><span>03</span>Track your visit</p></div>
    <p className="caption-2 muted">Academic demo. Use sample patient details.</p>
  </div><div className="panel login-panel"><p className="eyebrow caption-3">WELCOME TO MEDISLOT</p>
    <h2 className="heading-4">{register ? 'Create your account' : 'Log in to your account'}</h2>
    <p className="body-3 muted">{register ? 'Register as a patient to book your first visit.' : 'Your appointments are just a moment away.'}</p>
    <form onSubmit={submit}>
      {register && <label>Full name<input name="name" value={form.name} onChange={change} required autoComplete="name" /></label>}
      <label>Email address<input name="email" type="email" value={form.email} onChange={change} required autoComplete="email" /></label>
      {register && <label>Phone number<input name="phone" type="tel" pattern="[0-9]{10}" title="Enter 10 digits" value={form.phone} onChange={change} required autoComplete="tel" /></label>}
      <label>Password<input name="password" type="password" minLength={register ? 8 : undefined} value={form.password} onChange={change} required autoComplete={register ? 'new-password' : 'current-password'} /></label>
      {error && <p className="error" role="alert">{error}</p>}{message && <p className="success" role="status">{message}</p>}
      <button className="primary button-md" disabled={loading}>{loading ? 'Please wait…' : register ? 'Create account' : 'Log in'}</button>
    </form>
    <button className="text-button button-sm" onClick={() => { setRegister(!register); setError(''); setMessage(''); }}>{register ? 'Already registered? Log in' : 'New patient? Create an account'}</button>
  </div></section>;
}
