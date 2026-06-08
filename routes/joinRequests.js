const express = require('express');
const router = express.Router();
const { requestJoin, listStudentRequests, listPendingRequests, reviewRequest } = require('../controllers/joinRequestController');
const { attachCurrentUser, ensureAuthenticated, requireRole } = require('../middleware/auth');

router.post('/', attachCurrentUser, ensureAuthenticated, requireRole('student'), requestJoin);
router.get('/student', attachCurrentUser, ensureAuthenticated, requireRole('student'), listStudentRequests);
router.get('/pending', attachCurrentUser, ensureAuthenticated, requireRole('coordinator'), listPendingRequests);
router.put('/:id', attachCurrentUser, ensureAuthenticated, requireRole('coordinator'), reviewRequest);

module.exports = router;
