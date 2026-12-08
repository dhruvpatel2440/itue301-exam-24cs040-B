const mongoose = require('mongoose');
const { timeSlots, statuses, visitTypes } = require('../constants');

const appointmentSchema = new mongoose.Schema({
  appointmentNo: { type: String, required: true, unique: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date: { type: Date, required: true },
  timeSlot: { type: String, enum: timeSlots, required: true },
  visitType: { type: String, enum: visitTypes, default: 'in-person' },
  fee: { type: Number, min: 0, required: true },
  status: { type: String, enum: statuses, default: 'booked' },
}, { timestamps: true, collection: 'Appointment' });

// Cancelled appointments release their slots. MongoDB also prevents simultaneous bookings.
appointmentSchema.index({ doctorId: 1, date: 1, timeSlot: 1 }, {
  unique: true,
  partialFilterExpression: { status: { $in: ['booked', 'checked-in', 'in-consultation', 'completed'] } },
});
appointmentSchema.index({ patientId: 1, date: -1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
