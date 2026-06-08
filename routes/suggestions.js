const express = require('express');
const router = express.Router();
const { submitSuggestion, listSuggestions } = require('../controllers/suggestionController');
const { attachCurrentUser, ensureAuthenticated } = require('../middleware/auth');

router.post('/', attachCurrentUser, ensureAuthenticated, submitSuggestion);
router.get('/', attachCurrentUser, ensureAuthenticated, listSuggestions);

module.exports = router;
