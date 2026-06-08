const JoinRequest = require('../models/JoinRequest');
const Club = require('../models/Club');

async function requestJoin(req, res) {
  try {
    const { clubId } = req.body;
    if (!clubId) {
      return res.status(400).json({ message: 'Club ID is required' });
    }
    const existing = await JoinRequest.findOne({ clubId, studentId: req.currentUser._id });
    if (existing) {
      return res.status(400).json({ message: 'You already have a join request for this club' });
    }
    await JoinRequest.create({ clubId, studentId: req.currentUser._id });
    res.json({ message: 'Join request submitted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to submit join request' });
  }
}

async function listStudentRequests(req, res) {
  try {
    const requests = await JoinRequest.find({ studentId: req.currentUser._id }).populate('clubId', 'clubName category');
    res.json(requests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load requests' });
  }
}

async function listPendingRequests(req, res) {
  try {
    const clubs = await Club.find({ coordinator: req.currentUser._id }).select('_id');
    const clubIds = clubs.map((club) => club._id);
    const requests = await JoinRequest.find({ clubId: { $in: clubIds }, status: 'Pending' })
      .populate('studentId', 'name email')
      .populate('clubId', 'clubName');
    res.json(requests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load pending requests' });
  }
}

async function reviewRequest(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const request = await JoinRequest.findById(id).populate('clubId');
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }
    if (!request.clubId.coordinator.equals(req.currentUser._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    request.status = status;
    await request.save();
    res.json({ message: 'Join request updated', request });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to review request' });
  }
}

module.exports = { requestJoin, listStudentRequests, listPendingRequests, reviewRequest };
