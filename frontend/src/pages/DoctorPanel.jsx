import { useEffect, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const nextStatus = { booked: 'checked-in', 'checked-in': 'in-consultation', 'in-consultation': 'completed' };
export default function DoctorPanel() {
  const { token, logout } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([api('/appointments', { token, signal: controller.signal }), api('/doctors', { signal: controller.signal })])
      .then(([a, d]) => { setAppointments(a.appointments); setDoctors(d.doctors); })
      .catch(err => { if (err.name !== 'AbortError') { if (err.status === 401) logout(); else setError(err.message); } })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [token]);
  async function updateStatus(appointment) {
    setBusy(appointment._id); setError('');
    try {
      const data = await api(`/appointments/${appointment._id}/status`, { token, method: 'PATCH', body: { status: nextStatus[appointment.status] } });
      setAppointments(current => current.map(a => a._id === appointment._id ? data.appointment : a));
    } catch (err) { if (err.status === 401) logout(); else setError(err.message); }
    finally { setBusy(''); }
  }
  async function toggle(doctor) {
    setBusy(doctor._id); setError('');
    try {
      const data = await api(`/doctors/${doctor._id}`, { token, method: 'PATCH', body: { isAvailable: !doctor.isAvailable } });
      setDoctors(current => current.map(d => d._id === doctor._id ? data.doctor : d));
    } catch (err) { if (err.status === 401) logout(); else setError(err.message); }
    finally { setBusy(''); }
  }
  return <><div className="page-heading"><p className="eyebrow caption-3">CLINIC WORKSPACE</p><h1 className="heading-3">Doctor panel</h1><p className="body-3 muted">Update availability and move patients through their visit.</p></div>
    {error && <p className="error" role="alert">{error}</p>}
    {loading ? <div role="status"><p>Loading clinic data…</p><div className="skeleton" /></div> : <>
      <section className="panel"><h2 className="title-1">Doctor availability</h2><div className="doctor-list">{doctors.map(d => <div className="doctor-row" key={d._id}><div><strong className="title-3">{d.name}</strong><p className="caption-2 muted">{d.specialization} · ₹{d.consultationFee}</p></div><button className="secondary button-sm" disabled={busy === d._id} onClick={() => toggle(d)}>{d.isAvailable ? 'Available · mark unavailable' : 'Unavailable · mark available'}</button></div>)}</div></section>
      <section className="panel doctor-visits"><h2 className="title-1">Visit status updates</h2>{!appointments.length && <p className="muted">No appointments yet. New bookings will appear here after a refresh.</p>}
        {appointments.map(a => <article key={a._id} className="doctor-row"><div><strong className="title-3">{a.patientId?.name || 'Patient'} · {a.doctorId?.name}</strong><p className="caption-2 muted">{a.date.slice(0, 10)} · {a.timeSlot} · {a.status}</p><p className="caption-2">{a.appointmentNo}</p></div>{nextStatus[a.status] && <button className="primary button-sm" disabled={busy === a._id} onClick={() => updateStatus(a)}>Move to {nextStatus[a.status]}</button>}</article>)}
      </section></>}
  </>;
}
