const Registration = require('../models/Registration');
const Event = require('../models/Event');
const Club = require('../models/Club');

async function registerForEvent(req, res) {
  try {
    const { eventId } = req.body;
    if (!eventId) {
      return res.status(400).json({ message: 'Event ID is required' });
    }
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    const existing = await Registration.findOne({ eventId, studentId: req.currentUser._id });
    if (existing) {
      return res.status(400).json({ message: 'You are already registered for this event' });
    }
    const registration = await Registration.create({ eventId, studentId: req.currentUser._id });
    res.json({ message: 'Event registration successful', registration });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to register for event' });
  }
}

async function listStudentRegistrations(req, res) {
  try {
    const registrations = await Registration.find({ studentId: req.currentUser._id }).populate({ path: 'eventId', populate: { path: 'clubId', select: 'clubName' } });
    res.json(registrations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load registrations' });
  }
}

async function listEventRegistrations(req, res) {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId).populate('clubId');
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    const club = await Club.findById(event.clubId);
    if (!club.coordinator.equals(req.currentUser._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    const registrations = await Registration.find({ eventId }).populate('studentId', 'name email');
    res.json({ event, registrations });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load event registrations' });
  }
}

module.exports = { registerForEvent, listStudentRegistrations, listEventRegistrations };
