const express = require('express');
const router = express.Router();
const { listClubs, getClub, createClub, updateClub } = require('../controllers/clubController');
const { attachCurrentUser, ensureAuthenticated, requireRole } = require('../middleware/auth');

router.get('/', listClubs);
router.get('/:id', getClub);
router.post('/', attachCurrentUser, ensureAuthenticated, requireRole('coordinator'), createClub);
router.put('/:id', attachCurrentUser, ensureAuthenticated, requireRole('coordinator'), updateClub);

module.exports = router;
