const router = require('express').Router();
const Doctor = require('../models/Doctor');
const cache = require('../cache');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

router.get('/', async (req, res) => {
  const cached = cache.get('doctors:all');
  if (cached !== undefined) return res.set('X-Cache', 'HIT').json({ success: true, doctors: cached });
  const doctors = await Doctor.find().sort({ name: 1 }).lean();
  cache.set('doctors:all', doctors);
  res.set('X-Cache', 'MISS').json({ success: true, doctors });
});

router.patch('/:id', authGuard, authorize('doctor'), async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found.' });
  if (req.body?.isAvailable !== undefined && typeof req.body.isAvailable !== 'boolean') {
    return res.status(400).json({ success: false, message: 'isAvailable must be a Boolean.' });
  }
  doctor.isAvailable = req.body?.isAvailable ?? !doctor.isAvailable;
  await doctor.save();
  cache.del('doctors:all');
  res.json({ success: true, doctor });
});

module.exports = router;
