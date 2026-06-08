const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  technologies: { type: String, trim: true },
  experience: { type: String, trim: true },
  challenges: { type: String, trim: true },
  githubLink: { type: String, trim: true, default: '' },
  demoLink: { type: String, trim: true, default: '' },
  image: { type: String, default: '/images/project-default.png' },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Project', projectSchema);
