import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
export default function BookAppointmentPage() {
  const { token, role, logout } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');
  useEffect(() => {
    const controller = new AbortController();
    api('/doctors', { signal: controller.signal }).then(data => setDoctors(data.doctors))
      .catch(err => { if (err.name !== 'AbortError') setError('Unable to load doctors. Please refresh and try again.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);
  const selectedDoctor = doctors.find(doctor => doctor._id === doctorId);
  // Derived during render, never kept in a separate state variable.
  const fee = selectedDoctor ? Math.round(selectedDoctor.consultationFee * (visitType === 'video' ? 0.8 : 1)) : 0;
  if (role === 'doctor') return <Navigate to="/doctor" replace />;
  async function book(event) {
    event.preventDefault(); setSaving(true); setError(''); setConfirmation('');
    try {
      const data = await api('/appointments', { token, method: 'POST', body: { doctorId, date, timeSlot, visitType } });
      setConfirmation(`Appointment booked. Your appointment number is ${data.appointment.appointmentNo}.`);
    } catch (err) { if (err.status === 401) logout(); else setError(err.message); }
    finally { setSaving(false); }
  }
  return <><div className="page-heading"><p className="eyebrow caption-3">PLAN YOUR VISIT</p><h1 className="heading-3">Book an appointment</h1><p className="body-3 muted">Pick a doctor and a time that works for you.</p></div>
    <div className="booking-layout"><section className="panel"><h2 className="title-1">Appointment details</h2>
      {loading ? <div role="status"><p>Loading doctors…</p><div className="skeleton" /></div> : <form onSubmit={book}>
        <label>Doctor<select required value={doctorId} onChange={e => setDoctorId(e.target.value)}><option value="">Choose a doctor</option>{doctors.map(doctor => <option key={doctor._id} value={doctor._id} disabled={!doctor.isAvailable}>{doctor.name} · {doctor.specialization} · ₹{doctor.consultationFee}{!doctor.isAvailable ? ' · Unavailable' : ''}</option>)}</select></label>
        <div className="field-row"><label>Date<input type="date" required min={new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })} value={date} onChange={e => setDate(e.target.value)} /></label>
          <label>Time slot<select value={timeSlot} onChange={e => setTimeSlot(e.target.value)}>{slots.map(slot => <option key={slot}>{slot}</option>)}</select></label></div>
        <label>Visit type<select value={visitType} onChange={e => setVisitType(e.target.value)}><option value="in-person">In person</option><option value="video">Video visit</option></select></label>
        <p className="fee title-1">Payable fee: ₹{fee}</p>
        <button className="primary button-md" disabled={saving || !selectedDoctor?.isAvailable}>{saving ? 'Booking…' : 'Confirm appointment'}</button>
      </form>}
      {error && <p className="error" role="alert">{error}</p>}
      {confirmation && <div className="success" role="status"><p>{confirmation}</p><Link to="/my-appointments">View my appointments</Link></div>}
    </section><aside className="visit-guide"><p className="eyebrow caption-3">A VISIT THAT FITS YOUR DAY</p><h2 className="heading-4">Your doctor.<br />Your choice of visit.</h2><p className="body-3">Visit the clinic or connect by video. Video appointments cost 80% of the doctor's consultation fee.</p><div className="guide-detail"><h3 className="title-3">Morning appointments</h3><p className="body-3">09:00 to 12:30, in 30 minute slots.</p></div><div className="guide-detail"><h3 className="title-3">Plans changed?</h3><p className="body-3">Cancel from My appointments while your visit is still booked.</p></div></aside></div></>;
}
