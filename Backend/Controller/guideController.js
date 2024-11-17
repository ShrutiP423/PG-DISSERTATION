require('dotenv').config();
const pool = require('../config/dbconnection');
const uniqid = require('uniqid');
const cloudinary = require('../uploads/upload');


exports.guideRegistration = async (req, res) => {
  const { userId, name, uid, gender, number, college, qualification, department, experience, specialization, about, image } = req.body;

  try {
    // Generate the new userId based on the specified format
    const newUserId = `g${String(college).slice(-2)}${String(department).slice(-2)}${String(uid).slice(-4)}`;

    // Upload the image to Cloudinary
    await cloudinary.uploader.upload(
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

    // SQL to insert data into Guide table
    const sqlGuide = 'INSERT INTO Guide (userId, uid, qualification, experience, specialization, about) VALUES (?, ?, ?, ?, ?, ?)';

    // SQL to update data in User table
    const sqlUser = 'UPDATE User SET userId = ?, name = ?, number = ?, gender = ?, image = ?, collegeId = ?, departmentId = ? WHERE userId = ?';

    // Use a transaction for atomicity, ensuring both User and Guide tables are updated consistently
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

        // Insert data into the Guide table
        connection.query(sqlGuide, [newUserId, uid, qualification, experience, specialization, about], (err, result) => {
          if (err) {
            connection.rollback(() => {
              connection.release();
              console.error('Error inserting into Guide table: ', err);
              res.status(500).send('Server error');
            });
            return;
          }

          // Update the User table
          connection.query(sqlUser, [newUserId, name, number, gender, image_id, college, department, userId], (err, result) => {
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
              res.status(200).send('Guide registered successfully with updated userId!');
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

exports.getGuides = (req, res) => {
  try {
    const sql = `SELECT * FROM User u INNER JOIN Guide g ON u.userId = g.userId `;
    pool.query(sql, (err, result) => {
      if (err) {
        console.error('Error getting guide data ', err);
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

exports.getGuideById = (req, res) => {
  try {
    const { userId } = req.params;
    const sql = `SELECT * FROM User u INNER JOIN Guide g ON u.userId = g.userId WHERE u.userId = ?`;
    pool.query(sql, [userId], (err, result) => {
      if (err) {
        console.log('Error getting Guide by id', err);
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

exports.getGuideByBranch = (req, res) => {
  try {
    const { branch } = req.params;
    const sql = `SELECT * FROM User u INNER JOIN Guide g ON u.userId = g.userId WHERE u.departmentId = ?`;
    pool.query(sql, [branch], (err, result) => {
      if (err) {
        console.log('Error getting Guide by branch', err);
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

exports.getGuideByIdFromGuide = async (req, res) => {
  try {
    const { userId } = req.params
    pool.query('SELECT * FROM Guide WHERE userId=?', [userId], (err, result) => {
      if (err) {
        res.status(404).send('error')
      }
      res.status(200).json(result)
    })
  } catch (error) {

  }
}

exports.getGuideByCollege = async (req, res) => {
  try {
    const { adminId } = req.params;
    const sql = `SELECT 
    u.userId, 
    u.image, 
    u.name, 
    u.gender, 
    u.number, 
    d.departmentName, 
    g.uid, 
    g.experience, 
    g.qualification, 
    g.specialization, 
    g.guided, 
    CASE 
        WHEN a.adminId IS NOT NULL THEN 'Yes' 
        ELSE 'No'
    END AS isAdmin
FROM 
    User u
JOIN 
    Guide g ON u.userId = g.userId
JOIN 
    Departments d ON u.departmentId = d.departmentId AND u.collegeId = d.collegeId
LEFT JOIN 
    Admin a ON g.userId = a.adminId
WHERE 
    u.collegeId = (SELECT collegeId FROM User WHERE userId = ?)
AND 
    g.userId LIKE 'g%';`

    pool.query(sql, [adminId], (err, result) => {
      if (err) {
        console.log('Error getting Guide by college', err);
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

exports.getDepartmentGuides = async (req, res) => {
  try {
    const { userId } = req.params
    const sql = 'SELECT * FROM User u INNER JOIN Guide g WHERE u.userId = g.userId AND u.departmentId = (SELECT departmentId FROM User WHERE userId=?)'
    pool.query(sql, [userId], (err, result) => {
      if (err) {
        res.status(404).json({ message: 'Error occurred.', err: err })
      }
      res.status(200).json(result)
    })
  } catch (error) {
    res.status(500).send('Server error')
    console.log(error)
  }
}

exports.getMaxGuides = async (req, res) => {
  try {
    const maxGuides = 'SELECT * FROM Guide g INNER JOIN User u WHERE g.userId = u.userId ORDER BY guided DESC LIMIT 4 '
    pool.query(maxGuides, (err, result) => {
      if (err) {
        res.status(404).json({ message: 'Error occurred.', err: err })
      }
      res.status(200).json(result)
    })
  } catch (error) {
    res.status(500).send('Server error')
    console.log(error)
  }
}

exports.getMaxGuidesForDepartment = async (req, res) => {
  try {
    const { userId } = req.params
    const sql = 'SELECT * FROM User u INNER JOIN Guide g WHERE u.userId = g.userId AND u.departmentId = (SELECT departmentId FROM User WHERE userId=?) ORDER BY g.guided DESC LIMIT 4'
    pool.query(sql, [userId], (err, result) => {
      if (err) {
        res.status(404).json({ message: 'Error occurred.', err: err })
      }
      res.status(200).json(result)
    })
  } catch (error) {
    res.status(500).send('Server error')
    console.log(error)
  }
}

exports.addAdmin = async (req, res)=>{
  try {
    const {adminId} = req.params;
    pool.query('INSERT INTO Admin (adminId) VALUES (?)', [adminId], (err, result)=>{
      if(err){
        res.status(404).json({ message: 'Error occurred.', err: err })
      }
      res.status(200).json(result)
    })

  } catch (error) {
    res.status(500).send('Server error')
    console.log(error)
  }
}