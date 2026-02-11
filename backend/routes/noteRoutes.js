const express = require('express');
const router = express.Router();
const { createAudioNote, getAudioNotes, getNoteDetails, processNote } = require('../controllers/noteController');
const { protect } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, createAudioNote)
    .get(protect, getAudioNotes);

router.route('/:id')
    .get(protect, getNoteDetails);

router.post('/:id/process', protect, processNote);

module.exports = router;
