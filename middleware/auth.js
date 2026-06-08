const User = require('../models/User');

function ensureAuthenticated(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  }
  return res.status(401).json({ message: 'Authentication required' });
}

async function attachCurrentUser(req, res, next) {
  if (req.session && req.session.userId) {
    try {
      const user = await User.findById(req.session.userId).select('-password');
      req.currentUser = user;
    } catch (err) {
      console.error(err);
    }
  }
  next();
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.currentUser) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    if (req.currentUser.role !== role) {
      return res.status(403).json({ message: 'Access denied' });
    }
    next();
  };
}

module.exports = { ensureAuthenticated, attachCurrentUser, requireRole };
