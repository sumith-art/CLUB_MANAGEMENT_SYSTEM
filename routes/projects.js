const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const { submitProject, listProjects } = require('../controllers/projectController');
const { attachCurrentUser, ensureAuthenticated } = require('../middleware/auth');

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
  }),
});

router.post('/', attachCurrentUser, ensureAuthenticated, upload.single('image'), submitProject);
router.get('/', attachCurrentUser, ensureAuthenticated, listProjects);

module.exports = router;
