const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();
const {
  listEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  uploadGalleryImages,
} = require('../controllers/eventController');
const { attachCurrentUser, ensureAuthenticated, requireRole } = require('../middleware/auth');

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
  }),
});

router.get('/', listEvents);
router.get('/:id', getEvent);
router.post('/', attachCurrentUser, ensureAuthenticated, requireRole('coordinator'), createEvent);
router.put('/:id', attachCurrentUser, ensureAuthenticated, requireRole('coordinator'), updateEvent);
router.delete('/:id', attachCurrentUser, ensureAuthenticated, requireRole('coordinator'), deleteEvent);
router.post('/:id/gallery', attachCurrentUser, ensureAuthenticated, requireRole('coordinator'), upload.array('images', 10), uploadGalleryImages);

module.exports = router;
