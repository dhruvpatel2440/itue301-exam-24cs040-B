import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
import AppointmentCard from '../components/AppointmentCard';

export default function MyAppointmentsPage() {
  const { token, role, logout } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [cancelling, setCancelling] = useState('');
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');
  const [reload, setReload] = useState(0);
  useEffect(() => {
    if (role !== 'patient') return;
    const controller = new AbortController();
    setLoading(true); setError('');
    api('/appointments/my', { token, signal: controller.signal })
      .then(data => setAppointments(data.appointments))
      .catch(err => {
        if (err.name === 'AbortError') return;
        if (err.status === 401) logout();
        else setError('Unable to load your appointments. Please try again.');
      }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  // The auth token controls the request; logout only runs for an expired session.
  }, [token, role, reload]);
  if (role === 'doctor') return <Navigate to="/doctor" replace />;
  async function onCancel(appointmentNo) {
    const appointment = appointments.find(item => item.appointmentNo === appointmentNo);
    setCancelling(appointmentNo); setActionError('');
    try {
      const data = await api(`/appointments/${appointment._id}/cancel`, { token, method: 'PATCH' });
      setAppointments(current => current.map(item => item._id === appointment._id ? data.appointment : item));
    } catch (err) { if (err.status === 401) logout(); else setActionError(err.message); }
    finally { setCancelling(''); }
  }
  const filtered = appointments.filter(a => (status === 'All' || a.status === status) && (type === 'All' || a.visitType === type));
  return <><div className="page-heading heading-with-action"><div><p className="eyebrow caption-3">YOUR CARE, AT A GLANCE</p><h1 className="heading-3">My appointments</h1><p className="body-3 muted">Follow your visit from booking to completion.</p></div><Link className="primary button-md" to="/book">Book a visit</Link></div>
    <section className="filter-bar" aria-label="Appointment filters"><label>Status<select value={status} onChange={e => setStatus(e.target.value)}>{['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map(s => <option key={s}>{s}</option>)}</select></label>
      <label>Visit type<select value={type} onChange={e => setType(e.target.value)}>{['All', 'in-person', 'video'].map(t => <option key={t}>{t}</option>)}</select></label>
      <p className="caption-2 muted">{filtered.length} appointment{filtered.length !== 1 ? 's' : ''}</p></section>
    {actionError && <p className="error" role="alert">{actionError}</p>}
    {loading ? <div className="appointments-grid" role="status" aria-label="Loading appointments"><div className="skeleton" /><div className="skeleton" /></div>
      : error ? <div className="error" role="alert"><p>{error}</p><button className="secondary button-sm" onClick={() => setReload(reload + 1)}>Try again</button></div>
      : filtered.length ? <div className="appointments-grid">{filtered.map(a => <AppointmentCard key={a._id} appointmentNo={a.appointmentNo} doctorName={a.doctorId?.name || 'Doctor unavailable'} date={a.date} timeSlot={a.timeSlot} visitType={a.visitType} status={a.status} fee={a.fee} onCancel={onCancel} cancelling={cancelling === a.appointmentNo} />)}</div>
      : <div className="panel empty"><h2 className="title-1">{appointments.length ? 'No appointments match these filters' : 'Your first visit starts here'}</h2><p className="body-3 muted">{appointments.length ? 'Try a different status or visit type.' : 'Choose a doctor and book a morning appointment.'}</p><Link to="/book">Book an appointment</Link></div>}
  </>;
}
