const express = require('express');
const router = express.Router();
const { createAnnouncement, listAnnouncements } = require('../controllers/announcementController');
const { attachCurrentUser, ensureAuthenticated, requireRole } = require('../middleware/auth');

router.post('/', attachCurrentUser, ensureAuthenticated, requireRole('coordinator'), createAnnouncement);
router.get('/', listAnnouncements);

module.exports = router;
