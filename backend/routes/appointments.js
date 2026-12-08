const router = require('express').Router();
const { randomUUID } = require('node:crypto');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const appointmentEvents = require('../events/appointmentEvents');

router.use(authGuard);

router.post('/', authorize('patient'), validateAppointment, async (req, res) => {
  const { doctorId, date, timeSlot, visitType } = req.booking;
  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isAvailable) {
    return res.status(400).json({ success: false, message: 'Doctor does not exist or is unavailable.' });
  }
  const clash = await Appointment.findOne({ doctorId, date, timeSlot, status: { $ne: 'cancelled' } });
  if (clash) return res.status(409).json({ success: false, message: 'This doctor and time slot are already booked.' });
  const fee = Math.round(doctor.consultationFee * (visitType === 'video' ? 0.8 : 1));
  const appointment = await Appointment.create({ doctorId, date, timeSlot, visitType, fee,
    patientId: req.user.id, appointmentNo: `MS${Date.now()}${randomUUID().slice(0, 8)}` });
  appointmentEvents.emit('appointment-booked', { appointmentNo: appointment.appointmentNo,
    doctorName: doctor.name, date: date.toISOString().slice(0, 10), timeSlot });
  res.status(201).json({ success: true, appointment });
});

router.get('/my', authorize('patient'), async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1 }).populate('doctorId', 'name specialization');
  res.json({ success: true, appointments });
});

// The extra GET makes the doctor panel usable, in addition to the required eight endpoints.
router.get('/', authorize('doctor'), async (req, res) => {
  const appointments = await Appointment.find().sort({ date: -1 })
    .populate('doctorId', 'name specialization').populate('patientId', 'name');
  res.json({ success: true, appointments });
});

router.patch('/:id/cancel', async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });
  if (appointment.patientId.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: 'You can cancel only your own appointment.' });
  }
  if (appointment.status !== 'booked') {
    return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled.' });
  }
  // Match the old status too, so a concurrent doctor update cannot be overwritten.
  const updated = await Appointment.findOneAndUpdate({ _id: appointment.id, status: 'booked' },
    { status: 'cancelled' }, { returnDocument: 'after', runValidators: true }).populate('doctorId', 'name specialization');
  if (!updated) return res.status(400).json({ success: false, message: 'Appointment status has changed. Please refresh.' });
  res.json({ success: true, appointment: updated });
});

router.patch('/:id/status', authorize('doctor'), async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });
  const nextStatus = { booked: 'checked-in', 'checked-in': 'in-consultation', 'in-consultation': 'completed' };
  if (!nextStatus[appointment.status] || req.body?.status !== nextStatus[appointment.status]) {
    return res.status(400).json({ success: false, message: 'Move forward by exactly one status.' });
  }
  const updated = await Appointment.findOneAndUpdate({ _id: appointment.id, status: appointment.status },
    { status: req.body.status }, { returnDocument: 'after', runValidators: true })
    .populate('doctorId', 'name specialization').populate('patientId', 'name');
  if (!updated) return res.status(400).json({ success: false, message: 'Appointment status has changed. Please refresh.' });
  res.json({ success: true, appointment: updated });
});

module.exports = router;
