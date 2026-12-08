module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(error => error.message);
    return res.status(400).json({ success: false, message: 'Validation failed.', errors });
  }
  if (err.code === 11000) {
    const message = err.keyPattern?.email ? 'Email already registered.'
      : err.keyPattern?.doctorId ? 'This doctor and time slot are already booked.'
      : 'A record with this unique value already exists.';
    return res.status(409).json({ success: false, message });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid record ID.' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Request body must be valid JSON.' });
  }
  console.error('Server error:', err.message);
  res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' });
};
