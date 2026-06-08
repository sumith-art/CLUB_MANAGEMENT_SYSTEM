const Announcement = require('../models/Announcement');
const Club = require('../models/Club');

async function createAnnouncement(req, res) {
  try {
    const { title, content, clubId } = req.body;
    const club = await Club.findById(clubId);
    if (!club) {
      return res.status(404).json({ message: 'Club not found' });
    }
    if (!club.coordinator.equals(req.currentUser._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    const announcement = await Announcement.create({ title, content, clubId });
    res.json({ message: 'Announcement posted', announcement });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to post announcement' });
  }
}

async function listAnnouncements(req, res) {
  try {
    const announcements = await Announcement.find().populate('clubId', 'clubName').sort({ createdAt: -1 });
    res.json(announcements);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load announcements' });
  }
}

module.exports = { createAnnouncement, listAnnouncements };
