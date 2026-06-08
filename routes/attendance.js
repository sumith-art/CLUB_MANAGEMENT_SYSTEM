const express = require('express');
const router = express.Router();
const { listAttendance, markAttendance } = require('../controllers/attendanceController');
const { attachCurrentUser, ensureAuthenticated, requireRole } = require('../middleware/auth');

router.get('/:eventId', attachCurrentUser, ensureAuthenticated, requireRole('coordinator'), listAttendance);
router.post('/:eventId', attachCurrentUser, ensureAuthenticated, requireRole('coordinator'), markAttendance);

module.exports = router;
