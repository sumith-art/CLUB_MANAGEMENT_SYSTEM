const mongoose = require('mongoose');

const clubSchema = new mongoose.Schema({
  clubName: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  coordinator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  bannerImage: { type: String, default: '/images/club-banner-default.jpg' },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Club', clubSchema);
