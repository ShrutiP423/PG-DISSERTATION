const pool = require('../config/dbconnection');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const multer = require('multer');
const path = require('path');

exports.homepage = async (req, res) => {
  res.send("Hello")
}

exports.signup = async (req, res) => {
    const {userId, username, email, password, roles } = req.body;

    try {
        let errors = [];
          
        // Check if there are any errors
        if (errors.length > 0) {
            console.log(errors);
            return res.status(400).json({ errors });
        }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const final_password = await bcrypt.hash(password, salt);

    // Insert data into the database
    const sql = 'INSERT INTO User (userId,username, email, password, role) VALUES (?, ?, ?, ?,?)';
    pool.query(sql, [userId,username, email, final_password, roles], (err, result) => {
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

exports.guideRegistration = (req, res) => {
  const {userId, name, uid, gender, number, qualification,department, experience, specialization, about } = req.body;
  const image = req.file ? req.file.path : '';
  try {
    const sql = 'INSERT INTO Guide (userId,name,image,uid,gender,number,qualification,department,experience,specialization,about) VALUES (?,?,?,?,?,?,?,?,?,?,?)';
    pool.query(sql, [userId,name, image, uid, gender, number, qualification,department, experience, specialization, about], (err, result) => {

      if (err) {
        console.error('Error inserting data: ', err);
        res.status(500).send('Server error');
        return;
      }
      res.status(200).send('Guide Registered successfully!');
    });
  } catch (error) {
    console.log("Error! ", error)
    res.status(500).send('Error!')
  }

};

exports.studentRegistration = (req, res) => {
  const {userId, name, gender, prn, degree, branch, number, passingYear } = req.body;
  const image = req.file ? req.file.path : '';

  try {
    const sql = 'INSERT INTO Student (userId,name,image,gender,prn,degree,branch,number,passingYear) VALUES (?,?,?,?,?,?,?,?,?)';
  pool.query(sql, [userId,name, image, gender, prn, degree, branch, number, passingYear], (err, result) => {
    if (err) {
      console.error('Error inserting data: ', err);
      res.status(500).send('Server error');
      return;
    }
    res.status(200).send('Student Registered successfully!');
  });
  } catch (error) {
    console.log("Error! ",error);
    res.status(500).send('Error');
  }
};

exports.getGuides =(req,res)=>{
  try {
    const sql='SELECT * FROM Guide';
    pool.query(sql,(err,result)=>{
      if(err){
        console.error('Error getting guide data ',err);
        res.status(500).send('Server Error');
        return;
      }
      res.json(result);
    });
  } catch (error) {
    console.error('Error ',error);
    res.status(500).send("Error");
  }
}

exports.getStudents =(req,res)=>{
  try {
    const sql='SELECT * FROM Student';
    pool.query(sql,(err,result)=>{
      if(err){
        console.error('Error getting student data ',err);
        res.status(500).send('Server Error');
        return;
      }
      res.json(result);
    });
  } catch (error) {
    console.error('Error ',error);
    res.status(500).send("Error");
  }
}

exports.getGuideById= (req,res)=>{
  try {
    const {userId} = req.params;
    const sql='SELECT * FROM Guide where userId=?';
    pool.query(sql,[userId],(err,result)=>{
      if(err){
        console.log('Error getting Guide by id',err);
        res.status(500).send('Server error');
        return;
      }
      res.json(result);
    });
  } catch (error) {
    console.error('Error ',error);
    res.status(500).send('Error');
  }
}

exports.getStudentById= (req,res)=>{
  try {
    const {userId} = req.params;
    const sql='SELECT * FROM Student where userId=?';
    pool.query(sql,[userId],(err,result)=>{
      if(err){
        console.log('Error getting student by id',err);
        res.status(500).send('Server error');
        return;
      }
      res.json(result);
    });
  } catch (error) {
    console.error('Error ',error);
    res.status(500).send('Error');
  }
}