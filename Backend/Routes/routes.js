const express = require('express');
const router = express.Router();
const dissertationController = require('../Controller/dissertationController.js');
const multer = require('multer');
// const upload=multer({dest:'uploads/'});
const upload = require('../uploads/upload.js');

router.get("/", dissertationController.homepage)
router.get('/:userId', dissertationController.getUser)

/* Signup Form and Function*/
router.post('/signup', dissertationController.signup);

/* Login Form and Function*/
router.post('/login', dissertationController.login);

/* Guide Registration Form */
router.post('/signup/guide', dissertationController.guideRegistration);

/* Student Registration Form */
router.post('/signup/student', dissertationController.studentRegistration);

/** Notes */
router.post('/:userId/schedule/addNote', dissertationController.addNote);
router.put('/:userId/schedule/:noteId/updateNote', dissertationController.updateNote);
router.delete('/:userId/schedule/:noteId/deleteNote', dissertationController.deleteNote);
router.put('/:userId/schedule/:noteId/checkNote', dissertationController.checkNote);
 
/** Events */
router.post('/:userId/schedule/addEvent', dissertationController.addEvent);
router.put('/:userId/schedule/:eventId/updateEvent', dissertationController.updateEvent);
router.delete('/:userId/schedule/:eventId/deleteEvent', dissertationController.deleteEvent);
router.put('/:userId/schedule/:eventId/checkEvent', dissertationController.checkEvent);

/** Schedule */
router.get('/:userId/schedule/:date',dissertationController.scheduleForDate);
router.get('/:userId/schedule',dissertationController.schedule);
router.get('/:userId/schedulebydate',dissertationController.scheduleByDate);


/*Add Task */
router.post('/allottask/:userId', dissertationController.addTask);
router.put('/allottask/:userId/update/:taskId', dissertationController.editTask);

/* Submissions */
router.post('/:userId/:taskId/addSubmission',dissertationController.addSubmission);
router.put('/:taskId/:submissionId/editSubmission',dissertationController.editSubmission);
router.get('/:userId/submissions',dissertationController.getSubmissions);
router.get('/submissions/:submissionId',dissertationController.getSubmissionById);
router.get('/:taskId/taskSubmissions',dissertationController.getSubmissionByTask);
router.put('/:submissionId/feedback', dissertationController.addFeedback);
router.put('/:submissionId/credits', dissertationController.addCredits);

/*Get User email*/
//router.get('/user:email',dissertationController.getUserEmail);

/*Get Guide*/
router.get('/show/guides', dissertationController.getGuides);
router.get('/:userId/guide', dissertationController.getGuideById);
router.get('/guides/:college', dissertationController.getGuideByCollege);

/*Get Student*/
router.get('/show/students', dissertationController.getStudents);
router.get('/:userId/student', dissertationController.getStudentById);


router.get('/dissertation/:studentId', dissertationController.getDissertationByStudentId);
router.get('/dissertation/guideId/:guideId', dissertationController.getDissertationByGuideId);
router.put('/requests/:studentId/:guideId/decision', dissertationController.updateRequestDecision);
router.get('/requests/:guideId', dissertationController.getRequestByGuideId);
 
/*Get Tasks */
//router.get('/tasks',dissertationController.getTasks);
router.get('/task/taskId/:taskId', dissertationController.getTaskById);
router.get('/:userId/tasks', dissertationController.getAllTaskByUserId);


/*Delete Task*/
//router.delete('allottask/:userId/delete/:taskId',dissertationController.deleteTask);

// Chat 
router.post('/sendMsg/:senderId/:receiverId', dissertationController.sendMessage)
router.get('/getMsg/:receiverId/:senderId',dissertationController.getMessageBySenderId)

/*Add Dissertation */
router.post('/:userId/addDissertation',dissertationController.addDissertation);

router.get(`/guideId/:userId/dissertations`,dissertationController.getDissertationByGuideId);
// -------------- To be done ----------------

/*Get Dissertations*/
router.get('/show/dissertations',dissertationController.getDissertations);
router.get('/:userId/dissertation',dissertationController.getDissertationByStudentId);


/*Send Request */
router.post('/:studentId/addRequest/:guideId',dissertationController.addRequest);

/** Reserve Tools */
router.post('/tools/addTools',dissertationController.addTools);
router.get('/show/tools',dissertationController.getTools);
router.post('/:userId/tools/reserve/:toolId',dissertationController.reserveTool);
router.get('/:userId/reservation/:toolId',dissertationController.getReserveToolsByToolId);

router.get('/:userId/reservations',dissertationController.getReservation);
router.get('/:userId/reservations/:reservationId',dissertationController.getReservationById);
//router.put('/:userId/reservations/:reservationId/editStatus',dissertationController.editReserveStatus);

/*Templates */
router.get('/show/templates',dissertationController.getTemplates);
router.get('/show/templates/:temlateId',dissertationController.getTemplateById);




module.exports = router;