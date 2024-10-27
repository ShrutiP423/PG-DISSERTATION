require('dotenv').config();
const pool = require('../config/dbconnection');
const uniqid = require('uniqid');
const cloudinary = require('../uploads/upload');


exports.studentRegistration = async (req, res) => {
    const { userId, name, gender, prn, degree, branch, number, college, passingYear, image } = req.body;
  
    try {
      // Generate the new userId based on the specified format
      const newUserId = `s${String(college).slice(-2)}${String(branch).slice(-2)}${String(prn).slice(-4)}`;
      console.log('Cloud Name:', process.env.CLOUDINARY_CLOUD_NAME);
      console.log('API Key:', process.env.CLOUDINARY_API_KEY);
      console.log('API Secret:', process.env.CLOUDINARY_API_SECRET);
  
      // Upload the image to Cloudinary
      const result = await cloudinary.uploader.upload(
        image, {
          upload_preset: 'pic_upload',
          public_id: `${newUserId}_avatar`, // Use new userId for the image
          allowed_formats: ['jpg', 'png', 'webp', 'jpeg', 'svg', 'ico']
        }
      ).catch((error) => {
        console.log(error);
        return res.status(500).send('Image upload failed');
      });
  
      const image_id = `${newUserId}_avatar`;
  
      // SQL to insert data into the Student table
      const sqlStudent = 'INSERT INTO Student (userId, prn, degree, passingYear) VALUES (?, ?, ?, ?)';
  
      // SQL to update data in User table
      const sqlUser = 'UPDATE User SET userId = ?, name = ?, number = ?, gender = ?, image = ?, collegeId = ?, departmentId = ? WHERE userId = ?';
  
      // Use a transaction for atomicity, ensuring both User and Student tables are updated consistently
      pool.getConnection((err, connection) => {
        if (err) {
          console.error('Error connecting to database: ', err);
          res.status(500).send('Server error');
          return;
        }
  
        connection.beginTransaction(async (transactionErr) => {
          if (transactionErr) {
            connection.release();
            console.error('Transaction error: ', transactionErr);
            res.status(500).send('Transaction error');
            return;
          }
  
          // Insert data into the Student table
          connection.query(sqlStudent, [newUserId, prn, degree, passingYear], (err, result) => {
            if (err) {
              connection.rollback(() => {
                connection.release();
                console.error('Error inserting into Student table: ', err);
                res.status(500).send('Server error');
              });
              return;
            }
  
            // Update the User table
            connection.query(sqlUser, [newUserId, name, number, gender, image_id, college, branch, userId], (err, result) => {
              if (err) {
                connection.rollback(() => {
                  connection.release();
                  console.error('Error updating User table: ', err);
                  res.status(500).send('Server error');
                });
                return;
              }
  
              // Commit the transaction if both queries succeed
              connection.commit((commitErr) => {
                if (commitErr) {
                  connection.rollback(() => {
                    connection.release();
                    console.error('Error committing transaction: ', commitErr);
                    res.status(500).send('Transaction commit failed');
                  });
                  return;
                }
  
                connection.release();
                res.status(200).send('Successfully signed up with updated userId!');
              });
            });
          });
        });
      });
    } catch (error) {
      console.log("Error! ", error);
      res.status(500).send('Server error occurred');
    }
  };

  exports.getStudents = (req, res) => {
    try {
      const sql = `SELECT * FROM User u INNER JOIN Student s ON u.userId = s.userId `;
      pool.query(sql, (err, result) => {
        if (err) {
          console.error('Error getting student data ', err);
          res.status(500).send('Server Error');
          return;
        }
        res.json(result);
      });
    } catch (error) {
      console.error('Error ', error);
      res.status(500).send("Error");
    }
  }
  
  exports.getStudentById = async (req, res) => {
    const { userId } = req.params;
  
    try {
      const sql = `SELECT * FROM User u INNER JOIN Student s ON u.userId = s.userId WHERE u.userId = ?`;
  
      pool.query(sql, [userId], (err, result) => {
        if (err) {
          console.log('Error getting Student by id', err);
          res.status(500).send('Server error');
          return;
        }
        res.json(result);
      });
    } catch (error) {
      console.error('Error fetching student information:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  };
  
  exports.getStudentByIdFromStudent = async(req, res)=>{
    try {
      const {userId} = req.params
      pool.query('SELECT * FROM Student WHERE userId=?', [userId],(err, result)=>{
        if(err){
          res.status(404).send('error')
        }
        res.status(200).json(result)
      })
    } catch (error) {
      
    }
  }
  

  exports.getStudentByCollege = async (req, res)=>{
    try {
      const { adminId } = req.params;
      const sql = `SELECT 
    u.userId, 
    u.image, 
    u.name, 
    u.gender, 
    u.number, 
    d.departmentName,   
    s.passingYear, 
    s.prn, 
    s.degree
FROM 
    User u
JOIN 
    Student s ON u.userId = s.userId
JOIN 
    Departments d ON u.departmentId = d.departmentId  and u.collegeId = d.collegeId
WHERE 
    u.collegeId = (SELECT collegeId FROM User WHERE userId = ?)
AND 
    s.userId LIKE 's%';      `
      pool.query(sql, [adminId], (err, result) => {
        if (err) {
          console.log('Error getting Studnet by college', err);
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