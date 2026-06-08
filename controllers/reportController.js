const Report = require('../models/Report');
const Event = require('../models/Event');

async function createReport(req, res) {
  try {
    const { eventId, objectives, activities, outcomes, participantCount } = req.body;
    const event = await Event.findById(eventId).populate('clubId');
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    if (!event.clubId.coordinator.equals(req.currentUser._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    const report = await Report.create({
      eventId,
      eventName: event.title,
      date: event.date,
      venue: event.venue,
      objectives,
      activities,
      outcomes,
      participantCount,
    });
    res.json({ message: 'Report created', report });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to create report' });
  }
}

async function listReports(req, res) {
  try {
    const reports = await Report.find().sort({ createdAt: -1 });
    res.json(reports);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load reports' });
  }
}

module.exports = { createReport, listReports };
