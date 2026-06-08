const Feedback = require('../models/Feedback');
const Event = require('../models/Event');

async function submitFeedback(req, res) {
  try {
    const { eventId, rating, comment } = req.body;
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }
    const feedback = await Feedback.create({ eventId, studentId: req.currentUser._id, rating, comment });
    res.json({ message: 'Feedback submitted', feedback });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to submit feedback' });
  }
}

async function listFeedback(req, res) {
  try {
    const feedback = await Feedback.find().populate('eventId', 'title').populate('studentId', 'name');
    res.json(feedback);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load feedback' });
  }
}

module.exports = { submitFeedback, listFeedback };
