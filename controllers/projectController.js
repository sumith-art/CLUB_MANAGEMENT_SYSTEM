const Project = require('../models/Project');

async function submitProject(req, res) {
  try {
    const { title, description, technologies, experience, challenges, githubLink, demoLink } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: 'Project title and description are required' });
    }
    const image = req.file ? `/uploads/${req.file.filename}` : '/images/project-default.png';
    const project = await Project.create({
      title,
      description,
      technologies,
      experience,
      challenges,
      githubLink,
      demoLink,
      image,
      studentId: req.currentUser._id,
    });
    res.json({ message: 'Project showcase created', project });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to submit project' });
  }
}

async function listProjects(req, res) {
  try {
    const projects = await Project.find().populate('studentId', 'name email').sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load projects' });
  }
}

module.exports = { submitProject, listProjects };
