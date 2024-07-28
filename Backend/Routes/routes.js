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
module.exports = router;