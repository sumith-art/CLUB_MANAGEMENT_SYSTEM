const express = require('express');
const router = express.Router();
const { registerForEvent, listStudentRegistrations, listEventRegistrations } = require('../controllers/registrationController');
const { attachCurrentUser, ensureAuthenticated } = require('../middleware/auth');

router.post('/', attachCurrentUser, ensureAuthenticated, registerForEvent);
router.get('/student', attachCurrentUser, ensureAuthenticated, listStudentRegistrations);
router.get('/event/:eventId', attachCurrentUser, ensureAuthenticated, listEventRegistrations);

module.exports = router;
