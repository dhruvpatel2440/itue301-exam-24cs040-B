const statusColors = {
  booked: { background: '#dbeafe', color: '#1e40af' },
  'checked-in': { background: '#ccfbf1', color: '#115e59' },
  'in-consultation': { background: '#ffedd5', color: '#9a3412' },
  completed: { background: '#dcfce7', color: '#166534' },
  cancelled: { background: '#e5e7eb', color: '#374151' },
};

export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot,
  visitType, status, fee, onCancel, cancelling = false }) {
  const [year, month, day] = date.slice(0, 10).split('-');
  return <article className="appointment-card">
    <div className="card-top"><span className="caption-2">{appointmentNo}</span>
      <span className="badge caption-3" style={statusColors[status]}>{status}</span></div>
    <h2 className="title-1">{doctorName}</h2>
    <div className="appointment-details body-3"><span>{day}/{month}/{year}</span><span>{timeSlot}</span></div>
    <div className="card-bottom"><span className="body-3">{visitType} {visitType === 'video' && <span className="video-tag caption-3">VIDEO</span>}</span>
      <strong className="title-2">₹{fee}</strong></div>
    {status === 'booked' && <button className="secondary button-sm cancel-button" disabled={cancelling}
      onClick={() => onCancel(appointmentNo)}>{cancelling ? 'Cancelling…' : 'Cancel'}</button>}
  </article>;
}
