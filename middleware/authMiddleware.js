const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;
  
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      next();
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

// Middleware to check if user is admin
const admin = (req, res, next) => {
  if (req.user && req.user.role === 'Admin') {
    next();
  } else {
    return res.status(401).json({ message: 'Not authorized as admin' });
  }
};

// Middleware to check if user is a farmer
const farmer = (req, res, next) => {
  if (req.user && req.user.role === 'Farmer') {
    next();
  } else {
    return res.status(401).json({ message: 'Not authorized. Only farmers can perform this action.' });
  }
};

// Middleware to check if user is a vehicle owner
const vehicleOwner = (req, res, next) => {
  if (req.user && req.user.role === 'VehicleOwner') {
    next();
  } else {
    return res.status(401).json({ message: 'Not authorized. Only vehicle owners can perform this action.' });
  }
};

module.exports = { protect, admin, farmer, vehicleOwner };