const express = require('express');
const router = express.Router();
const { submitFeedback, listFeedback } = require('../controllers/feedbackController');
const { attachCurrentUser, ensureAuthenticated } = require('../middleware/auth');

router.post('/', attachCurrentUser, ensureAuthenticated, submitFeedback);
router.get('/', attachCurrentUser, ensureAuthenticated, listFeedback);

module.exports = router;
