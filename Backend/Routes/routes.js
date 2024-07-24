const express = require('express');
const router = express.Router();
const dissertationController = require('../Controller/dissertationController.js');


router.get("/", dissertationController.homepage)

/* Signup Form and Function*/
router.post('/signup', dissertationController.signup);

/* Login Form and Function*/
router.post('/login', dissertationController.login);



module.exports = router;