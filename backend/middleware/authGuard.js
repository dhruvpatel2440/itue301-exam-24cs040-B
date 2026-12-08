const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config');

module.exports = function authGuard(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Please log in.' });
  }
  try {
    const payload = jwt.verify(header.slice(7), jwtSecret, { algorithms: ['HS256'] });
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Your session is invalid or expired. Please log in again.' });
  }
};
