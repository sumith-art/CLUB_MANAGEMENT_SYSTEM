const Attendance = require('../models/Attendance');
const Event = require('../models/Event');
const Club = require('../models/Club');

async function listAttendance(req, res) {
  try {
    const { eventId } = req.params;
    const event = await Event.findById(eventId).populate('clubId');
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    if (!event.clubId.coordinator.equals(req.currentUser._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    const attendance = await Attendance.find({ eventId }).populate('studentId', 'name email');
    res.json({ event, attendance });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load attendance' });
  }
}

async function markAttendance(req, res) {
  try {
    const { eventId } = req.params;
    const { studentId, status } = req.body;
    const event = await Event.findById(eventId).populate('clubId');
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    if (!event.clubId.coordinator.equals(req.currentUser._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    if (!['Present', 'Absent'].includes(status)) {
      return res.status(400).json({ message: 'Invalid attendance status' });
    }
    let record = await Attendance.findOne({ eventId, studentId });
    if (!record) {
      record = await Attendance.create({ eventId, studentId, status });
    } else {
      record.status = status;
      await record.save();
    }
    res.json({ message: 'Attendance saved', record });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to update attendance' });
  }
}

module.exports = { listAttendance, markAttendance };
