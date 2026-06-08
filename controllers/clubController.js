const Club = require('../models/Club');
const JoinRequest = require('../models/JoinRequest');
const Event = require('../models/Event');
const Announcement = require('../models/Announcement');
const Report = require('../models/Report');

async function listClubs(req, res) {
  try {
    const clubs = await Club.find().populate('coordinator', 'name email');
    const clubData = await Promise.all(
      clubs.map(async (club) => {
        const members = await JoinRequest.countDocuments({ clubId: club._id, status: 'Approved' });
        const events = await Event.countDocuments({ clubId: club._id });
        return {
          ...club.toObject(),
          membersCount: members,
          eventsCount: events,
        };
      })
    );
    res.json(clubData);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load clubs' });
  }
}

async function getClub(req, res) {
  try {
    const { id } = req.params;
    const club = await Club.findById(id).populate('coordinator', 'name email');
    if (!club) {
      return res.status(404).json({ message: 'Club not found' });
    }
    const events = await Event.find({ clubId: id }).sort({ date: 1 });
    const announcements = await Announcement.find({ clubId: id }).sort({ createdAt: -1 });
    const reports = await Report.find({ eventId: { $in: events.map((item) => item._id) } }).sort({ createdAt: -1 });
    const membersCount = await JoinRequest.countDocuments({ clubId: id, status: 'Approved' });

    res.json({ club, events, announcements, reports, membersCount });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load club details' });
  }
}

async function createClub(req, res) {
  try {
    const { clubName, description, category } = req.body;
    if (!clubName || !description || !category) {
      return res.status(400).json({ message: 'Club name, description, and category are required' });
    }
    const club = await Club.create({
      clubName,
      description,
      category,
      coordinator: req.currentUser._id,
    });
    res.json({ message: 'Club created successfully', club });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to create club' });
  }
}

async function updateClub(req, res) {
  try {
    const { id } = req.params;
    const { clubName, description, category } = req.body;
    const club = await Club.findOneAndUpdate(
      { _id: id, coordinator: req.currentUser._id },
      { clubName, description, category },
      { new: true }
    );
    if (!club) {
      return res.status(404).json({ message: 'Club not found or access denied' });
    }
    res.json({ message: 'Club updated', club });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to update club' });
  }
}

module.exports = { listClubs, getClub, createClub, updateClub };
