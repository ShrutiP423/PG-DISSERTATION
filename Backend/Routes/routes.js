const express = require('express');
const router = express.Router();
const dissertationController = require('../Controller/dissertationController.js');
const booksController = require('../Controller/booksController.js');
const plagiarismController = require('../Controller/plagiarismController.js');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

// Define the route for plagiarism check
router.post('/checkPlagiarism', upload.single('file'), plagiarismController.checkPlagiarismController);

// Dissertation-related routes
router.get('/auth/zoom', dissertationController.getAuthUrl);
router.get('/auth/zoom/callback', dissertationController.getCallback);
router.get('/auth/zoom/refresh-token', dissertationController.refreshToken);
router.post('/join/signature', dissertationController.joinUrl);
router.get('/getZak/token', dissertationController.getZakToken);
router.get('/getSignature/token', dissertationController.getSignature);

router.post('/:userId/meet/schedule-meeting', dissertationController.scheduleMeetingsForUsers);
router.get('/:userId/meet/meetings', dissertationController.getUserMeetings);

router.get('/progress/:userId', dissertationController.getProgress);
router.get("/", dissertationController.homepage);
router.get('/:userId', dissertationController.getUser);
router.put('/:userId/updateProfile', dissertationController.updateUsers);

/* Signup Form and Function*/
router.post('/signup', dissertationController.signup);

/* Login Form and Function*/
router.post('/login', dissertationController.login);
router.post('/logout', dissertationController.logout);

/* Guide Registration Form */
router.post('/signup/guide', dissertationController.guideRegistration);

/* Student Registration Form */
router.post('/signup/student', dissertationController.studentRegistration);

/** College */
router.post('/colleges/addCollege', dissertationController.addCollege);
router.get('/show/colleges', dissertationController.getColleges);
router.get('/show/colleges/:collegeId', dissertationController.getCollegeById);
router.put('/colleges/:collegeId/updateCollege', dissertationController.updateCollege);
router.delete('/colleges/:collegeId/deleteCollege', dissertationController.deleteCollege);

/** Department */
router.post('/:collegeId/departments/addDepartment', dissertationController.addDepartment);
router.get('/show/departments', dissertationController.getDepartments);
router.get('/:collegeId/show/departments', dissertationController.getDepartmentsByCollege);
router.get('/:collegeId/departments/:departmentId', dissertationController.getDepartmentsById);
router.put('/departments/:departmentId/updateDepartment', dissertationController.updateDepartment);
router.delete('/departments/:departmentId/deleteDepartment', dissertationController.deleteDepartment);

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
router.get('/:userId/schedule/:date', dissertationController.scheduleForDate);
router.get('/:userId/schedule', dissertationController.schedule);
router.get('/:userId/schedulebydate', dissertationController.scheduleByDate);

/* Add Task */
router.post('/allottask/:userId', dissertationController.addTask);
router.put('/allottask/:userId/update/:taskId', dissertationController.editTask);

/* Submissions */
router.post('/:userId/:taskId/addSubmission', dissertationController.addSubmission);
router.put('/:taskId/:submissionId/editSubmission', dissertationController.editSubmission);
router.get('/:userId/submissions', dissertationController.getSubmissions);
router.get('/submissions/:submissionId', dissertationController.getSubmissionById);
router.get('/:taskId/taskSubmissions', dissertationController.getSubmissionByTask);
router.put('/:submissionId/feedback', dissertationController.addFeedback);
router.put('/:submissionId/credits', dissertationController.addCredits);

/* Get Guide */
router.get('/show/guides', dissertationController.getGuides);
router.get('/:userId/guide', dissertationController.getGuideById);
router.get('/guides/:branch', dissertationController.getGuideByBranch);
router.get('/guides/:college', dissertationController.getGuideByCollege);

/* Get Student */
router.get('/show/students', dissertationController.getStudents);
router.get('/:userId/student', dissertationController.getStudentById);

/* Dissertation Routes */
router.get('/dissertation/:studentId', dissertationController.getDissertationByStudentId);
router.get('/dissertation/guideId/:guideId', dissertationController.getDissertationByGuideId);
router.put('/requests/:studentId/:guideId/decision', dissertationController.updateRequestDecision);
router.get('/requests/:guideId', dissertationController.getRequestByGuideId);
router.get('/requests/studentId/:studentId', dissertationController.getRequestByStudentId);

/* Get Tasks */
router.get('/task/taskId/:taskId', dissertationController.getTaskById);
router.get('/:userId/tasks', dissertationController.getAllTaskByUserId);

/* Delete Task */
router.delete('/allottask/:studentId/delete/:taskId', dissertationController.deleteTask);

// Chat Routes
router.post('/sendMsg/:senderId/:receiverId', dissertationController.sendMessage);
router.get('/getMsg/:receiverId/:senderId', dissertationController.getMessageBySenderId);

/* Add Dissertation */
router.post('/:userId/addDissertation', dissertationController.addDissertation);
router.get(`/guideId/:userId/dissertations`, dissertationController.getDissertationByGuideId);

/* Get Dissertations */
router.get('/show/dissertations', dissertationController.getDissertations);
router.get('/:userId/dissertation', dissertationController.getDissertationByStudentId);

/* Send Request */
router.post('/:studentId/addRequest/:guideId', dissertationController.addRequest);

/** Reserve Tools */
router.post('/tools/addTools', dissertationController.addTools);
router.get('/show/tools', dissertationController.getTools);
router.post('/:userId/tools/reserve/:toolId', dissertationController.reserveTool);
router.get('/:userId/reservation/:toolId', dissertationController.getReserveToolsByToolId);
router.get('/:userId/reservations', dissertationController.getReservation);
router.get('/:userId/reservations/:reservationId', dissertationController.getReservationById);
router.put('/:userId/reservations/:reservationId/editStatus', dissertationController.editReserveStatus);

/* Templates */
router.get('/show/templates', dissertationController.getTemplates);
router.get('/show/templates/:templateId', dissertationController.getTemplateById);

/** Books */
router.post('/api/getRecommendations', booksController.getRecommendations);
router.post('/api/savePreferences', booksController.savePrefer);

module.exports = router;
