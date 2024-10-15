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
const { sendVerificationEmail } = require('../config/sendEmail');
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

const generateAccessToken = (id) => {
  if (!id) {
    console.log('Payload required.')
  }
  const maxAge = 3 * 24 * 60 * 60 * 1000
  const token = jwt.sign({ id }, secret, { expiresIn: maxAge });
  return token;
}

exports.signup = async (req, res) => {

  const { username, email, password, roles } = req.body;
  // Hash the password
  bcrypt.genSalt(10, (err, salt) => {
    if (err) {
      console.error('Error generating salt:', err);
      return res.status(500).json({ message: 'Server error while generating salt.' });
    }

    bcrypt.hash(password, salt, (err, final_password) => {
      if (err) {
        console.error('Error hashing password:', err);
        return res.status(500).json({ message: 'Server error while hashing password.' });
      }

      let userId = roles === 'Guide' ? 'g' + uniqid() : 's' + uniqid();

      // Check if username or email already exists
      const checkUserExistence = 'SELECT * FROM User WHERE username = ? OR email = ?';
      pool.query(checkUserExistence, [username, email], (err, results) => {
        if (err) {
          console.error('Error checking user existence:', err);
          return res.status(500).json({ message: 'Error checking user existence.' });
        }
        if (results.length > 0) {
          return res.status(400).json({
            success: false,
            message: 'Username or email already exists.'
          });
        }

        // Insert data into the database
        const sql = 'INSERT INTO User (userId, username, email, password, role) VALUES (?, ?, ?, ?, ?)';
        pool.query(sql, [userId, username, email, final_password, roles], async (err, result) => {
          if (err) {
            console.error('Error inserting data:', err);
            return res.status(500).json({ message: 'Error inserting data.' });
          }
          const token = generateAccessToken(userId);

          // sendVerificationEmail(email, token)
          //   .then(() => {
          //     res.status(200).json({ message: 'Signup successful! Please check your email to verify your account.' });
          //   })
          //   .catch(emailErr => {
          //     console.error('Error sending email:', emailErr);
          //     res.status(500).json({ message: 'Error sending verification email.' });
          //   });

          console.log('Generated Token:', token);  // Log the token to see if it's being created
          res.cookie('jwt', token);

          return res.status(200).json({ success: true, userId: userId, token: token });
        });
      });
    });
  });
};

exports.verify = async (req, res) => {
  const { token } = req.query;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    // Update the verified status in the User table
    const updateQuery = 'UPDATE User SET verified = TRUE WHERE id = ?';
    db.query(updateQuery, [userId], (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Error verifying email.' });
      }

      if (result.affectedRows > 0) {
        res.status(200).json({ message: 'Email verified successfully!' });
      } else {
        res.status(404).json({ message: 'User not found or already verified.' });
      }
    });
  } catch (error) {
    console.error('Verification error:', error);
    res.status(400).json({ message: 'Invalid or expired token.' });
  }
}


exports.login = async (req, res) => {
  try {
    let admin = false;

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

      const user = results[0]; // Access the first row of the result

      try {
        // Check if the user is an admin
        pool.query('SELECT * FROM Admin', async (err, list) => {
          if (err) {
            return res.status(404).send('Error occurred while checking admin.');
          }

          // Check if userId is in the list of admins
          const isAdmin = list.some(admin => admin.adminId === user.userId);

          if (isAdmin) {
            admin = true; // Set the admin flag to true if the user is an admin
          }

          // Compare password
          const isMatch = await bcrypt.compare(password, user.password);
          if (!isMatch) {
            return res.status(400).send('Invalid password.');
          }

          console.log("Login success!");

          // Generate JWT token
          const token = generateAccessToken(user.userId);
          console.log('Generated Token:', token); // Log the token to see if it's being created

          // Set the token in a cookie
          res.cookie('jwt', token);

          // Return the response, including the admin flag
          return res.status(200).json({
            success: true,
            user: user,
            token: token,
            admin: admin // Return the admin flag here
          });
        });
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


exports.logout = (req, res) => {
  return res.status(200).send('Logout successful.');
}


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



exports.getUser = async (req, res) => {
  const { userId } = req.params;

  try {
    let result;
    const sql = `SELECT * FROM User WHERE userId = ?`;
    pool.query(sql, [userId], (err, result) => {
      if (err) {
        console.log('Error getting Guide by id', err);
        res.status(500).send('Server error');
        return;
      }
      res.json(result);
    });

  } catch (error) {
    console.error('Error fetching user image:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

exports.updateUsers = (req, res) => {
  const { userId } = req.params;
  const { name, email, number } = req.body;

  // SQL query to update the user's name, email, and number based on the userId
  const sql = 'UPDATE User SET name = ?, email = ?, number = ? WHERE userId = ?';

  // Execute the query with the provided values
  pool.query(sql, [name, email, number, userId], (err, result) => {
    if (err) {
      console.error('Error updating user:', err);
      res.status(500).send('Server error');
      return;
    }

    // If no rows were affected, the user with the specified userId was not found
    if (result.affectedRows === 0) {
      res.status(404).send('User not found');
      return;
    }

    // Successfully updated the user
    res.status(200).send('User updated successfully');
  });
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
      console.log('what')
      console.log('Query result:', result);
      res.json(result);
    });
  } catch (error) {
    console.error('Error ', error);
    res.status(500).send("Error");
  }
}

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

exports.getGuideByIdFromGuide = async(req, res)=>{
  try {
    const {userId} = req.params
    pool.query('SELECT * FROM Guide WHERE userId=?', [userId],(err, result)=>{
      if(err){
        res.status(404).send('error')
      }
      res.status(200).json(result)
    })
  } catch (error) {
    
  }
}

exports.getGuideByCollege = async (req, res) => {
  try {
    const { college } = req.params;
    const sql = 'SELECT * FROM Guide where college=?';
    pool.query(sql, [college], (err, result) => {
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








