const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  eventName: { type: String, required: true, trim: true },
  date: { type: Date, required: true },
  venue: { type: String, required: true, trim: true },
  objectives: { type: String, required: true, trim: true },
  activities: { type: String, required: true, trim: true },
  outcomes: { type: String, required: true, trim: true },
  participantCount: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Report', reportSchema);
