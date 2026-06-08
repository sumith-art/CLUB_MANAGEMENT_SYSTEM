const express = require('express');
const router = express.Router();
const { createReport, listReports } = require('../controllers/reportController');
const { attachCurrentUser, ensureAuthenticated, requireRole } = require('../middleware/auth');

router.post('/', attachCurrentUser, ensureAuthenticated, requireRole('coordinator'), createReport);
router.get('/', listReports);

module.exports = router;
