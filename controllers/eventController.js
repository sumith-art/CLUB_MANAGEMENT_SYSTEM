const Event = require('../models/Event');
const Club = require('../models/Club');
const Registration = require('../models/Registration');

async function listEvents(req, res) {
  try {
    const events = await Event.find().populate('clubId', 'clubName category');
    const eventData = await Promise.all(
      events.map(async (event) => {
        const registeredCount = await Registration.countDocuments({ eventId: event._id });
        return { ...event.toObject(), registeredCount };
      })
    );
    res.json(eventData);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load events' });
  }
}

async function getEvent(req, res) {
  try {
    const { id } = req.params;
    const event = await Event.findById(id).populate('clubId', 'clubName category');
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    const registeredCount = await Registration.countDocuments({ eventId: id });
    res.json({ ...event.toObject(), registeredCount });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load event' });
  }
}

async function createEvent(req, res) {
  try {
    const { title, description, date, time, venue, registrationDeadline, clubId } = req.body;
    if (!title || !description || !date || !time || !venue || !registrationDeadline || !clubId) {
      return res.status(400).json({ message: 'All event fields are required' });
    }
    const club = await Club.findById(clubId);
    if (!club) {
      return res.status(404).json({ message: 'Club not found' });
    }
    if (!club.coordinator.equals(req.currentUser._id)) {
      return res.status(403).json({ message: 'Only the coordinator can create events for this club' });
    }
    const event = await Event.create({ title, description, date, time, venue, registrationDeadline, clubId });
    res.json({ message: 'Event created successfully', event });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to create event' });
  }
}

async function updateEvent(req, res) {
  try {
    const { id } = req.params;
    const { title, description, date, time, venue, registrationDeadline } = req.body;
    const event = await Event.findById(id).populate('clubId');
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    if (!event.clubId.coordinator.equals(req.currentUser._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    event.title = title || event.title;
    event.description = description || event.description;
    event.date = date || event.date;
    event.time = time || event.time;
    event.venue = venue || event.venue;
    event.registrationDeadline = registrationDeadline || event.registrationDeadline;
    await event.save();
    res.json({ message: 'Event updated', event });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to update event' });
  }
}

async function deleteEvent(req, res) {
  try {
    const { id } = req.params;
    const event = await Event.findById(id).populate('clubId');
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    if (!event.clubId.coordinator.equals(req.currentUser._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    await event.remove();
    res.json({ message: 'Event deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to delete event' });
  }
}

async function uploadGalleryImages(req, res) {
  try {
    const { id } = req.params;
    const event = await Event.findById(id).populate('clubId');
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    if (!event.clubId.coordinator.equals(req.currentUser._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'At least one image is required' });
    }
    const paths = req.files.map((file) => `/uploads/${file.filename}`);
    event.gallery = event.gallery.concat(paths);
    await event.save();
    res.json({ message: 'Gallery images uploaded', gallery: event.gallery });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to upload gallery images' });
  }
}

module.exports = { listEvents, getEvent, createEvent, updateEvent, deleteEvent, uploadGalleryImages };
