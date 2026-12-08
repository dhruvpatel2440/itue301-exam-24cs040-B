const mongoose = require('mongoose');
const { timeSlots, visitTypes } = require('../constants');

module.exports = function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body || {};
  const parsed = new Date(`${date}T00:00:00.000Z`);
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const validDate = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
    && !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
  if (!mongoose.isValidObjectId(doctorId) || !validDate || date < today
      || !timeSlots.includes(timeSlot) || !visitTypes.includes(visitType)) {
    return res.status(400).json({ success: false,
      message: 'Choose a valid doctor, today or a future date, an allowed time slot and visit type.' });
  }
  // Date normalization and all input checks happen before a database query.
  req.booking = { doctorId, date: parsed, timeSlot, visitType };
  next();
};
