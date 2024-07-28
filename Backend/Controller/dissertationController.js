const pool = require('../config/dbconnection');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const multer = require('multer');
const path = require('path');

exports.homepage = async (req, res) => {
  res.send("Hello")
}

exports.signup = async (req, res) => {
  const { username, email, password, confirm_password, roles } = req.body;

  try {
    let errors = [];
    if (!username || !email || !password || !confirm_password || !roles) {
      errors.push('Please fill in all required fields');
    }

    const reg_pwd = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$^&*()_-]).{8,}$/;

    if (!reg_pwd.test(password)) {
      errors.push('Password should contain at least 8 characters including one lowercase letter, one uppercase letter, one digit, and one special character.');
    }

    if (password !== confirm_password) {
      errors.push('Password and confirm password do not match.');
    }

    // Check if there are any errors
    if (errors.length > 0) {
      console.log(errors);
      return res.status(400).json({ errors });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const final_password = await bcrypt.hash(password, salt);

    // Insert data into the database
    const sql = 'INSERT INTO User (username, email, password, role) VALUES (?, ?, ?, ?)';
    pool.query(sql, [username, email, final_password, roles], (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).send('Error inserting data.');
      }
      return res.status(200).send('Data added successfully.');
    });

  } catch (err) {
    console.error(err);
    return res.status(500).send('Server error.');
  }
};

exports.login = async (req, res) => {
  try {
    // Validate user input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Please provide both username and password.' });
    }

    const sql = 'SELECT * FROM User WHERE username = ?';
    pool.query(sql, [username], async (err, results) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).send('Server error.');
      }

      // Check if user exists
      if (!results || results.length === 0) {
        return res.status(400).send('User not found.');
      }

      const user = results[0];  // Access the first row of the result

      try {
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
          return res.status(400).send('Invalid password.');
        }

        console.log("Login success!");
        return res.status(200).json({ success: true, user: user });
      } catch (bcryptErr) {
        console.error('Bcrypt error:', bcryptErr);
        return res.status(500).send('Server error.');
      }
    });
  } catch (err) {
    console.error('General error:', err);
    return res.status(500).send('Server error.');
  }
};

exports.guideRegistration=(req,res)=>{
  const {name,uid,gender,number,qualification,experience,specialization,about}=req.body;
  const image=req.file ? req.file.path : '';
  
  const sql='INSERT INTO Guide (name,image,uid,gender,number,qualification,experience,specialization,about) VALUES (?,?,?,?,?,?,?,?,?)';
  pool.query(sql, [name,image,uid,gender,number,qualification,experience,specialization,about],(err,result)=>{
    if(err){
      console.error('Error inserting data: ',err);
      res.status(500).send('Server error');
      return;
    }
    res.status(200).send('Guide Registered successfully!');
  });
};

exports.studentRegistration=(req,res)=>{
  const {name,gender,prn,degree,branch,number,passingYear}=req.body;
  const image=req.file ? req.file.path : '';
  
  const sql='INSERT INTO Student (name,image,gender,prn,degree,branch,number,passingYear) VALUES (?,?,?,?,?,?,?,?)';
  pool.query(sql, [name,image,gender,prn,degree,branch,number,passingYear],(err,result)=>{
    if(err){
      console.error('Error inserting data: ',err);
      res.status(500).send('Server error');
      return;
    }
    res.status(200).send('Student Registered successfully!');
  });
};