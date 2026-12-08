const appointmentEvents = require('../events/appointmentEvents');

appointmentEvents.on('appointment-booked', async (appointment) => {
  try {
    console.log(`${new Date().toISOString()} [REMINDER] start ${appointment.appointmentNo}`);
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log(`${new Date().toISOString()} [REMINDER] done ${appointment.appointmentNo}; ${appointment.doctorName}; ${appointment.date}; ${appointment.timeSlot}`);
  } catch (error) {
    console.error('[REMINDER] failed:', error.message);
  }
});
