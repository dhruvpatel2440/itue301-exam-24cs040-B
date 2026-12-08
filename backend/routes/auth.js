const router = require('express').Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { jwtSecret } = require('../config');

router.post('/register', async (req, res) => {
  const { name, email, phone, password } = req.body || {};
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ success: false, message: 'Password needs at least 8 characters and at most 72 bytes.' });
  }
  const hashedPassword = await bcrypt.hash(password, 10);
  // Never trust a role from the client.
  const user = await User.create({ name, email, phone, password: hashedPassword, role: 'patient' });
  res.status(201).json({ success: true, message: 'Account created. Please log in.',
    user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ success: false, message: 'Email or password is incorrect.' });
  }
  const token = jwt.sign({ id: user.id, role: user.role }, jwtSecret, { expiresIn: '1h' });
  res.json({ success: true, token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

module.exports = router;
