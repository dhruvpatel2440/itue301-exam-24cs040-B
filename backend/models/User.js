const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email.'] },
  password: { type: String, required: true, select: false },
  phone: { type: String, required: true, match: [/^\d{10}$/, 'Phone must contain 10 digits.'] },
  role: { type: String, enum: ['patient', 'doctor', 'admin'], default: 'patient' },
}, { timestamps: true, collection: 'User' });

module.exports = mongoose.model('User', userSchema);
