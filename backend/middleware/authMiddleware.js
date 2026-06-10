const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  try {
    // 1. Extract token
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ message: 'Not authorized, no token' });
    }

    // 2. Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtErr) {
      return res.status(401).json({ message: 'Session expired. Please log in again.' });
    }

    // 3. Find user in DB
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'Account not found. Please register or log in again.' });
    }

    req.user = user;
    return next();

  } catch (err) {
    // Catch-all: DB connection issues, etc.
    console.error('Auth middleware error:', err.message);
    return res.status(500).json({ message: 'Server error during authentication. Is MongoDB running?' });
  }
};

module.exports = { protect };