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

/*router.post('/:userId/schedule/addNote', dissertationController.addNote);
router.put('/:userId/schedule/:noteId/updateNote', dissertationController.updateNote);
router.delete('/:userId/schedule/:noteId/deleteNote', dissertationController.deleteNote);
router.post('/:userId/schedule/:noteId/checkNote', dissertationController.checkNote);

router.post('/:userId/schedule/addEvent', dissertationController.addEvent);
router.put('/:userId/schedule/:eventId/updateEvent', dissertationController.updateEvent);
router.delete('/:userId/schedule/:eventId/deleteEvent', dissertationController.deleteEvent);
router.post('/:userId/schedule/:eventId/checkEvent', dissertationController.checkEvent);

router.get('/:userId/schedule/:date',dissertationController.scheduleForDate);
router.get('/:userId/schedule',dissertationController.schedule);


/*Add Dissertation */
//router.post('/addDissertation',dissertationController.addDissertation);
//router.put('/addGuideIdToDissertation',dissertationController.addGuideId);

/*Send Request */
//router.post('/addRequest',dissertationController.addRequest);
//router.put('/requestApproval',diisertation.requestApproval);

/*Add Task */
router.post('/allottask/:userId',dissertationController.addTask);
router.put('/allottask/:userId/update/:taskId',dissertationController.editTask);

/*Add Submissions*/
//router.post('/addSubmission',dissertationController.addSubmission);
//router.put('/editSubmission',dissertationController.editSubmission);

/*Add Events*/
//router.post('/addEvents',dissertationController.addEvents);

/*Add Notes*/
//router.post('/addNotes',dissertationController.addNotes);

/*Get User email*/
//router.get('/user:email',dissertationController.getUserEmail);

/*Get Guide*/
router.get('/guides',dissertationController.getGuides);
router.get('/guide/:userId',dissertationController.getGuideById);

/*Get Student*/
router.get('/students',dissertationController.getStudents);
router.get('/student/:userId',dissertationController.getStudentById);

/*Get Dissertations
router.get('/dissertations',dissertationController.getDissertations);
router.get('/dissertation/:dissertationId',dissertationController.getDissertationById);
*/
router.get('/dissertation/:studentId',dissertationController.getDissertationByStudentId);
router.get('/dissertation/guideId/:guideId',dissertationController.getDissertationByGuideId);
router.put('/requests/:studentId/:guideId/decision', dissertationController.updateRequestDecision);
router.get('/requests/:guideId',dissertationController.getRequestByGuideId);

/*Get Tasks */
//router.get('/tasks',dissertationController.getTasks);
router.get('/task/taskId/:taskId',dissertationController.getTaskById);
router.get('/task/:userId',dissertationController.getAllTaskByDissertationId);

/*Get Submissions*/
//router.get('submissions/:taskId',dissertationController.getSubmissions);

/*Get Events
router.get('/events/:studentId',dissertationController.getEventByStudentId);
*/
/*Get Note*/
//router.get('/notes/:studentId',dissertationController.getNoteByStudentId);


  /*Delete Task*/
  //router.delete('allottask/:userId/delete/:taskId',dissertationController.deleteTask);
 
module.exports = router;