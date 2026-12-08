const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const config = require('./config');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');
require('./listeners/reminderListener');

const app = express();
app.use(require('./middleware/requestLogger'));
app.use(cors({ origin: config.clientOrigins, exposedHeaders: ['X-Cache'] }));
app.use(express.json({ limit: '20kb' }));
app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/doctors', require('./routes/doctors'));
app.use('/api/v1/appointments', require('./routes/appointments'));
app.use(require('./middleware/notFound'));
app.use(require('./middleware/errorHandler'));

async function start() {
  await mongoose.connect(config.mongoUri);
  await Promise.all([User.init(), Doctor.init(), Appointment.init()]);
  app.listen(config.port, () => console.log(`MediSlot API: http://localhost:${config.port}/api/v1`));
}

start().catch(error => { console.error('Startup failed:', error.message); process.exit(1); });
