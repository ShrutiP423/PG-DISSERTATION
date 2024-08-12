const express = require('express');
const router = express.Router();
const dissertationController = require('../Controller/dissertationController.js');
const multer = require('multer');
const upload=multer({dest:'uploads/'});

router.get("/", dissertationController.homepage)

/* Signup Form and Function*/
router.post('/signup', dissertationController.signup);

/* Login Form and Function*/
router.post('/login', dissertationController.login);

/* Guide Registration Form */
router.post('/signup/guide',upload.single('image'),dissertationController.guideRegistration);

/* Student Registration Form */
router.post('/signup/student',upload.single('image'),dissertationController.studentRegistration);

router.post('/:userId/schedule/addNote', dissertationController.addNote);
router.put('/:userId/schedule/:noteId/updateNote', dissertationController.updateNote);
router.delete('/:userId/schedule/:noteId/deleteNote', dissertationController.deleteNote);
router.post('/:userId/schedule/:noteId/checkNote', dissertationController.checkNote);

router.post('/:userId/schedule/addEvent', dissertationController.addEvent);
router.put('/:userId/schedule/:eventId/updateEvent', dissertationController.updateEvent);
router.delete('/:userId/schedule/:eventId/deleteEvent', dissertationController.deleteEvent);
router.post('/:userId/schedule/:eventId/checkEvent', dissertationController.checkEvent);

router.get('/:userId/schedule/:date',dissertationController.scheduleForDate);
router.get('/:userId/schedule',dissertationController.schedule);

module.exports = router;