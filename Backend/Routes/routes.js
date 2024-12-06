const express = require('express');
const router = express.Router();
const dissertationController = require('../Controller/dissertationController.js');
const booksController = require('../Controller/booksController.js');
const plagiarismController = require('../Controller/plagiarismController.js');
const msgController = require('../Controller/msgController.js')
const eventController = require('../Controller/eventController.js')
const noteController = require('../Controller/noteController.js')
const scheduleController = require('../Controller/scheduleController.js')
const zoomController = require('../Controller/zoomController.js')
const submissionController = require('../Controller/submissionController.js')
const collegeController = require('../Controller/collegeController.js')
const departmentController = require('../Controller/departmentController.js')
const multer = require('multer');
const marksheetController = require('../Controller/marksheetController.js');
const progressController=require('../Controller/progressController.js')
const templateController=require('../Controller/templateController.js')
const toolsController=require('../Controller/toolsController.js')
const taskController=require('../Controller/taskController.js')
const requestController=require('../Controller/requestController.js')
const paymentContoller = require('../Controller/paymentController.js')
const guideController = require('../Controller/guideController.js')
const studentController = require('../Controller/studentController.js')
const userController = require('../Controller/userController.js')
const topicsController = require('../Controller/topicsController.js')
const notificationController = require('../Controller/notificationController.js')
const {requireAuth} = require('../middleware/authMiddleware.js')

const upload = multer({ dest: 'uploads/' });

// Define the route for plagiarism check
router.post('/checkPlagiarism/check', upload.single('file'), plagiarismController.checkPlagiarismController);

router.get('/protected-route', requireAuth, dissertationController.auth);

router.get('/progress/:userId',progressController.getProgress);
router.get("/", dissertationController.homepage)
router.get('/:userId', userController.getUser)
router.put('/:userId/updateProfile',userController.updateUsers)

/* Signup Form and Function*/
router.post('/signup', userController.signup);
router.get('/verify', userController.verify);

/* Login Form and Function*/
router.post('/login', userController.login);
router.post('/logout', userController.logout);

/* Guide Registration Form */
router.post('/signup/guide', guideController.guideRegistration);

/* Student Registration Form */
router.post('/signup/student', studentController.studentRegistration);

/** College */
router.post('/colleges/addCollege', collegeController.addCollege);
router.get('/show/colleges', collegeController.getColleges);
router.get('/show/colleges/:collegeId', collegeController.getCollegeById);
router.put('/colleges/:collegeId/updateCollege', collegeController.updateCollege);
router.delete('/colleges/:collegeId/deleteCollege', collegeController.deleteCollege);

/** Department */
router.post('/:collegeId/departments/addDepartment', departmentController.addDepartment);
router.get('/show/departments', departmentController.getDepartments);
router.get('/:collegeId/show/departments', departmentController.getDepartmentsByCollege);
router.get('/:collegeId/departments/:departmentId', departmentController.getDepartmentsById);
router.put('/departments/:departmentId/updateDepartment', departmentController.updateDepartment);
router.delete('/departments/:departmentId/deleteDepartment', departmentController.deleteDepartment);

/** Notes */
router.post('/:userId/schedule/addNote', noteController.addNote);
router.put('/:userId/schedule/:noteId/updateNote', noteController.updateNote);
router.delete('/:userId/schedule/:noteId/deleteNote', noteController.deleteNote);
router.put('/:userId/schedule/:noteId/checkNote', noteController.checkNote);

/** Events */
router.post('/:userId/schedule/addEvent', eventController.addEvent);
router.put('/:userId/schedule/:eventId/updateEvent', eventController.updateEvent);
router.delete('/:userId/schedule/:eventId/deleteEvent', eventController.deleteEvent);
router.put('/:userId/schedule/:eventId/checkEvent', eventController.checkEvent);

/** Schedule */
router.get('/:userId/schedule/:date', scheduleController.scheduleForDate);
router.get('/:userId/schedule', scheduleController.schedule);
router.get('/:userId/schedulebydate', scheduleController.scheduleByDate);

/*Task */
router.post('/allottask/:userId', taskController.addTask);
router.put('/allottask/:userId/update/:taskId', taskController.editTask);
router.get('/task/taskId/:taskId', taskController.getTaskById);
router.get('/:userId/tasks', taskController.getAllTaskByUserId);
router.delete('/allottask/:studentId/delete/:taskId', taskController.deleteTask);

/* Submissions */
router.post('/:userId/:taskId/addSubmission', submissionController.addSubmission);
router.put('/:taskId/:submissionId/editSubmission', submissionController.editSubmission);
router.get('/:userId/submissions', submissionController.getSubmissions);
router.get('/submissions/:submissionId', submissionController.getSubmissionById);
router.get('/:taskId/taskSubmissions', submissionController.getSubmissionByTask);
router.put('/:submissionId/feedback', submissionController.addFeedback);
router.put('/:submissionId/credits', submissionController.addCredits);
router.get('/:userId/final-submission', submissionController.finalSubmission)
router.put('/submissions/:submissionId/finalize', submissionController.updateOnFinalSubmission);
router.post('/:userId/progressReport', progressController.getProgressReport)
router.post('/:submissionId/update', submissionController.updateSubmission)

/* Get Guide */
router.get('/show/guides', guideController.getGuides);
router.get('/:userId/get/department-guides', guideController.getDepartmentGuides)
router.get('/:userId/guide', guideController.getGuideById);
router.get('/:userId/get-guide', guideController.getGuideByIdFromGuide);
router.get('/guides/:branch',guideController.getGuideByBranch);
router.get('/max/guides', guideController.getMaxGuides);
router.get('/:userId/max/department-guides', guideController.getMaxGuidesForDepartment);
router.get('/:adminId/college/guides', guideController.getGuideByCollege);
router.post('/:adminId/promote', guideController.addAdmin)

/* Get Student */
router.get('/show/students', studentController.getStudents);
router.get('/:adminId/college/students', studentController.getStudentByCollege);
router.get('/:userId/student', studentController.getStudentById);
router.get('/:userId/get-student', studentController.getStudentByIdFromStudent);

/* Dissertation Routes */
router.get('/dissertation/:studentId', dissertationController.getDissertationByStudentId);
router.get('/dissertation/guideId/:guideId', dissertationController.getDissertationByGuideId);

/*Request*/
router.put('/requests/:studentId/:guideId/decision', requestController.updateRequestDecision);
router.get('/requests/:guideId', requestController.getRequestByGuideId);
router.get('/requests/studentId/:studentId', requestController.getRequestByStudentId);
router.post('/:studentId/addRequest/:guideId', requestController.addRequest);



// Chat 
router.post('/sendMsg/:senderId/:receiverId', msgController.sendMessage)
router.get('/getMsg/:receiverId/:senderId', msgController.getMessageBySenderId)
router.put('/:receiverId/:senderId/seen', msgController.changeSeen)
router.get('/:receiverId/msg-count', msgController.getUnseenMessageCount)
 router.get('/:receiverId/latest-msg', msgController.getUnseenMessage)

/* Add Dissertation */
router.post('/:userId/addDissertation', dissertationController.addDissertation);
router.get(`/guideId/:userId/dissertations`, dissertationController.getDissertationByGuideId);

/* Get Dissertations */
router.get('/show/dissertations', dissertationController.getDissertations);
router.get('/:userId/dissertation', dissertationController.getDissertationByStudentId);
router.get('/show/all/dissertations',dissertationController.getDissertationsWithUser)
router.post('/:userId/updateDissertation', dissertationController.updateDissertation)
router.put('/dissertation/:studentId/views', dissertationController.updateViews)
router.put('/dissertation/:studentId/publish', dissertationController.updatePublish)
router.get('/max/dissertations', dissertationController.getMaxDissertations);

/** Reserve Tools */
router.post('/tools/addTools', toolsController.addTools);
router.get('/show/tools', toolsController.getTools);
router.get('/get/:toolId', toolsController.getToolById);
router.put('/:toolId/edit/tool-status', toolsController.editToolStatus);
router.get('/show/:toolId/reservations', toolsController.checkReservations);
router.post('/:userId/tools/reserve/:toolId', toolsController.reserveTool);
router.get('/:userId/reservation/:toolId', toolsController.getReserveToolsByToolId);
router.get('/:userId/reservations', toolsController.getReservation);
router.get('/:reservationId/reservationTimes', toolsController.getTimeslotsByReservationId)
router.get('/:userId/reservations/:reservationId', toolsController.getReservationById);
router.put('/:userId/reservations/:reservationId/editStatus', toolsController.editReserveStatus);
router.delete('/:toolid/deleteTools',toolsController.deleteTool);
router.put('/:toolid/editTools',toolsController.editTools);
router.post('/:toolId/check-available-quantity-reusable', toolsController.checkAvailableQuantityForReusable)
router.post('/:toolId/check-available-quantity-non-reusable', toolsController.checkAvailableQuantityForNonReusable)

/*Templates */
router.post('/:adminId/templates/add', templateController.addTemplates);
router.get('/show/templates', templateController.getTemplates);
router.get('/show/templates/:templateId', templateController.getTemplateById);
router.put('/:templateId/views', templateController.updateTemplateViews)
router.get('/max/templates', templateController.maxTemplates)

/** Books */
router.post('/api/getRecommendations', booksController.getRecommendations);
router.post('/:userId/api/savePreferences', booksController.savePrefer)


/* Marksheet*/
router.get('/:studentId/get/marks', marksheetController.getMarksheet)
router.get('/:studentId/publish', marksheetController.publish)
router.get('/:studentId/get-file', marksheetController.getFinalFile)

/**Reservation payment */
router.post('/:userId/:toolId/create-checkout-session', paymentContoller.pay)
router.get('/:userId/:toolId/payment/success/:sessionId', paymentContoller.paymentSuccess)
router.get('/payment-history/:pi',paymentContoller.getPaymentHistory)

/** Match college */
router.get('/:userId/:adminId/match', userController.matchCollege)

/** AI topics */
router.post('/ai/topics', topicsController.getTopics)
router.post('/ai/topics/more', topicsController.getMoreTopics)

/** Zoom */
router.get('/auth/zoom', zoomController.getAuthUrl);
router.get('/auth/zoom/callback', zoomController.getCallback);
router.get('/auth/zoom/refresh-token', zoomController.refreshToken);
router.post('/join/signature', zoomController.joinUrl);
router.get('/getZak/token', zoomController.getZakToken);
router.get('/getSignature/token', zoomController.getSignature);

router.post('/:userId/meet/schedule-meeting', zoomController.scheduleMeetingsForUsers);
router.get('/:userId/meet/meetings', zoomController.getUserMeetings);

router.post('/:userId/notifications', notificationController.addNotification)
router.get('/:userId/get-notifications', notificationController.getNotification)
router.put('/:userId/notifications/:id', notificationController.updateNotification)
router.get('/:userId/task-deadline',taskController.deadline);

router.put('/submissions/:submissionId/finalize', submissionController.updateOnFinalSubmission);


module.exports = router;
