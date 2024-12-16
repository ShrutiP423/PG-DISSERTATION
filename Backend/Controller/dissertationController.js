require('dotenv').config();
const pool = require('../config/dbconnection');
const bcrypt = require('bcryptjs');
const exp = require('constants');
const { validationResult } = require('express-validator');
const uniqid = require('uniqid');
const cloudinary = require('../uploads/upload');
const util = require('util');
// const createToken = require('./authController')
const cookie = require('cookie')
// const { sendVerificationEmail } = require('../config/sendEmail');
const jwt = require('jsonwebtoken')
const secret = 'Dissertation is my secret'
const crypto = require('crypto')
const query = util.promisify(pool.query).bind(pool);

exports.homepage = async (req, res) => {
  res.send("Hello")
}

exports.auth = async (req, res) => {
  console.log('Auth function called');
  res.status(200).send('Hello');
}


exports.getDissertationByGuideId = (req, res) => {
  try {
    const { userId } = req.params;
    const sql = 'SELECT * FROM Dissertations where guideId=?';
    pool.query(sql, [userId], (err, result) => {
      if (err) {
        console.log('Error getting Dissertation by guideId', err);
        res.status(500).send('Server error');
        return;
      }
      res.json(result);
    });
  } catch (error) {
    console.error('Error ', error);
    res.status(500).send('Error');
  }
}
exports.addDissertation = async (req, res) => {
  const { studentName, topic, description } = req.body;
  const { userId } = req.params;
  try {
    const sql = 'INSERT INTO Dissertations (studentId, topic, description) VALUES (?,?,?)';
    pool.query(sql, [userId, topic, description], (err, result) => {

      if (err) {
        console.error('Error inserting Task data: ', err);
        res.status(500).send('Server error');
        return;
      }
      res.status(200).send('Task Added successfully!');
    });
  } catch (error) {
    console.log("Error! ", error)
    res.status(500).send('Error!')
  }
}

exports.getDissertations = async (req, res) => {
  try {

    const sql = 'SELECT * FROM Dissertations';
    pool.query(sql, (err, result) => {
      if (err) {
        console.log('Error getting dissertations:', err);
        res.status(500).send('Server error');
        return;
      }
      res.json(result);
    });
  } catch (error) {
    console.error('Error in getDissertations:', error);
    res.status(500).send('Error');
  }
};

exports.getDissertationByStudentId = async (req, res) => {
  try {
    const { userId } = req.params;
    const sql = 'SELECT * FROM Dissertations where studentId=? ';
    pool.query(sql, [userId], (err, result) => {
      if (err) {
        console.log('Error getting dissertations:', err);
        res.status(500).send('Server error');
        return;
      }
      res.json(result);
    });
  } catch (error) {
    console.error('Error in getDissertations:', error);
    res.status(500).send('Error');
  }
};

exports.getDissertationsWithUser = async (req, res) => {
  try {
    const sql = 'SELECT u.name, u.image, d.topic, d.description, d.studentId, d.guideId, d.views, d.coverImg FROM User u JOIN Dissertations d WHERE u.userId = d.studentId AND status="Completed" and publish=1'
    pool.query(sql, (err, result) => {
      if (err) {
        res.status(500).send('Server error.')
        console.log(err)
      }
      res.json(result)
    })
  } catch (error) {
    console.error('Error in getDissertations:', error);
    res.status(500).send('Error');
  }
}

exports.updateViews = async (req, res) => {
  try {
    const { studentId } = req.params
    pool.query('UPDATE Dissertations SET views = views + 1 WHERE studentId = ?', [studentId], (err, result) => {
      if (err) {
        res.status(500).send('Server error.')
      }
    })
  } catch (error) {
    console.error('Error in getDissertations:', error);
    res.status(500).send('Error');
  }
}

exports.updatePublish = async (req, res) => {
  try {
    const { studentId } = req.params
    const { image } = req.body
    await cloudinary.uploader.upload(
      image, {
      upload_preset: 'pic_upload',
      public_id: `${studentId}_dcover`,
      allowed_formats: ['jpg', 'png', 'webp', 'jpeg', 'svg', 'ico']
    }
    )
      .catch((error) => {
        console.log(error);
      });
    const image_id = `${studentId}_dcover`
    pool.query('UPDATE Dissertations SET publish = 1, coverImg=? WHERE studentId=?', [image_id, studentId], (err, result) => {
      if (err) {
        res.status(500).send('Server error.')
      }
      res.status(200).json({ message: 'Success!' })
    })

  } catch (error) {
    console.error('Error in getDissertations:', error);
    res.status(500).send('Error');
  }
}


exports.getMaxDissertations = async (req, res)=>{
  try {
    const maxD = 'SELECT * FROM Dissertations WHERE status="Completed" and publish=1 ORDER BY views DESC LIMIT 4;'
    pool.query(maxD, (err, result)=>{
      if(err){
        res.status(404).json({message: 'Error occured'})
      }
      res.status(200).json(result)
    })
  } catch (error) {
    console.error('Error in getMaxDissertations:', error);
    res.status(500).send('Error');
  }
}


exports.updateDissertation = async (req, res)=>{
  try {
    const { userId } = req.params;
    const { topic,  description } = req.body;

    let sql = 'UPDATE Dissertations SET ';
    const params = [];

    let updateFields = [];

    if (topic !== undefined) {
        updateFields.push('topic = ?');
        params.push(topic);
    }

    if (description !== undefined) {
        updateFields.push('description = ?');
        params.push(description);
    }

    // Check if there are fields to update
    if (updateFields.length === 0) {
        res.status(400).send('No fields to update');
        return;
    }

    // Join the fields with commas and complete the SQL query
    sql += updateFields.join(', ') + ' WHERE studentId = ?';
    params.push(userId);
    pool.query(sql, params, (err, result) => {
        if (err) {
            console.error('Error updating dissertation:', err);
            res.status(500).send('Server error');
            return;
        }

        if (result.affectedRows === 0) {
            res.status(404).send('Event not found');
            return;
        }

        res.status(200).send('Update successful');
    });

  } catch (error) {
    
  }
}





