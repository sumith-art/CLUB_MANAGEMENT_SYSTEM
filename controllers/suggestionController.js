const Suggestion = require('../models/Suggestion');

async function submitSuggestion(req, res) {
  try {
    const { content, category } = req.body;
    if (!content) {
      return res.status(400).json({ message: 'Suggestion content is required' });
    }
    const suggestion = await Suggestion.create({ studentId: req.currentUser._id, content, category });
    res.json({ message: 'Suggestion submitted', suggestion });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to submit suggestion' });
  }
}

async function listSuggestions(req, res) {
  try {
    const suggestions = await Suggestion.find().populate('studentId', 'name email').sort({ createdAt: -1 });
    res.json(suggestions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load suggestions' });
  }
}

module.exports = { submitSuggestion, listSuggestions };
