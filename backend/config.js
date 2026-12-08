const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true });

if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
  throw new Error('Create backend/.env using .env.example and set MONGO_URI and JWT_SECRET.');
}

module.exports = {
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  port: Number(process.env.PORT || 5000),
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:4173')
    .split(',').map(origin => origin.trim()),
};
