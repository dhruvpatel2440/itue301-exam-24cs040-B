const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { mongoUri } = require('../config');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const Appointment = require('../models/Appointment');

async function seed() {
  await mongoose.connect(mongoUri);
  await Promise.all([User.init(), Doctor.init(), Appointment.init()]);
  const doctors = [
    { name: 'Dr. Meera Shah', specialization: 'General medicine', consultationFee: 500, isAvailable: true },
    { name: 'Dr. Arjun Patel', specialization: 'Dermatology', consultationFee: 750, isAvailable: true },
    { name: 'Dr. Kavya Desai', specialization: 'Cardiology', consultationFee: 1000, isAvailable: false },
  ];
  for (const doctor of doctors) {
    await Doctor.updateOne({ name: doctor.name }, { $setOnInsert: doctor }, { upsert: true, runValidators: true });
  }
  // Demo accounts only. Running the seed again keeps existing accounts and appointments.
  const accounts = [
    { name: 'Dhruv', email: 'patient@medislot.test', role: 'patient', phone: '9876543210' },
    { name: 'Doctor demo', email: 'doctor@medislot.test', role: 'doctor', phone: '9876543211' },
  ];
  for (const account of accounts) {
    if (!(await User.exists({ email: account.email }))) {
      await User.create({ ...account, password: await bcrypt.hash('MediSlot@123', 10) });
    }
  }
  console.log('Seed ready: 3 doctors; patient@medislot.test / doctor@medislot.test; password: MediSlot@123');
}

seed().catch(error => { console.error(error.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
