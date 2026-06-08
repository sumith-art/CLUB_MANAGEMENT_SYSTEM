const express = require('express');
const router = express.Router();
const { register, login, logout, profile } = require('../controllers/authController');
const { attachCurrentUser, ensureAuthenticated } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.get('/profile', attachCurrentUser, ensureAuthenticated, profile);

module.exports = router;
