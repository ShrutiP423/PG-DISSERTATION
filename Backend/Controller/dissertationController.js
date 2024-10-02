require('dotenv').config();
const pool = require('../config/dbconnection');
const bcrypt = require('bcryptjs');
const exp = require('constants');
const { validationResult } = require('express-validator');
const uniqid = require('uniqid');
const cloudinary = require('cloudinary').v2;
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
  res.send('Hello');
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

      let userId = roles === 'guide' ? 'g' + uniqid() : 's' + uniqid();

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
        const token = generateAccessToken(user.userId);
        console.log('Generated Token:', token);  // Log the token to see if it's being created
        res.cookie('jwt', token);
        return res.status(200).json({ success: true, user: user, token: token });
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
    await cloudinary.uploader.upload(
      image, {
      upload_preset: 'pic_upload',
      public_id: `${userId}_avatar`,
      allowed_formats: ['jpg', 'png', 'webp', 'jpeg', 'svg', 'ico']
    }
    )
      .catch((error) => {
        console.log(error);
      });
    const image_id = `${userId}_avatar`

    const sql = 'INSERT INTO Guide (userId,uid, qualification,experience,specialization,about) VALUES (?,?,?,?,?,?)';

    const sql1 = 'UPDATE User SET name=?, number=?, gender=?, image=?, collegeId=?, departmentId=? WHERE userId = ?'

    pool.query(sql, [userId, uid, qualification, experience, specialization, about], (err, result) => {

      if (err) {
        console.error('Error inserting data: ', err);
        res.status(500).send('Server error');
        return;
      }
      pool.query(sql1, [name, number, gender, image_id, college, department, userId], (err, result) => {

        if (err) {
          console.error('Error inserting data: ', err);
          res.status(500).send('Server error');
          return;
        }
      })
      res.status(200).send('Guide Registered successfully!');
    });
  } catch (error) {
    console.log("Error! ", error)
    res.status(500).send('Error!')
  }

};


exports.studentRegistration = async (req, res) => {
  const { userId, name, gender, prn, degree, branch, number, college, passingYear, image } = req.body;
  // const image = req.file ? req.file.path : '';


  try {

    await cloudinary.uploader.upload(
      image, {
      upload_preset: 'pic_upload',
      public_id: `${userId}_avatar`,
      allowed_formats: ['jpg', 'png', 'webp', 'jpeg', 'svg', 'ico']
    }
    )
      .catch((error) => {
        console.log(error);
      });
    const image_id = `${userId}_avatar`

    const sql = 'INSERT INTO Student (userId,prn,degree,passingYear) VALUES (?,?,?,?)';

    const sql1 = 'UPDATE User SET name=?, number=?, gender=?, image=?, collegeId=?, departmentId=? WHERE userId = ?'

    pool.query(sql, [userId, prn, degree, passingYear], (err, result) => {

      if (err) {
        console.error('Error inserting data: ', err);
        res.status(500).send('Server error');
        return;
      }

      pool.query(sql1, [name, number, gender, image_id, college, branch, userId], (err, result) => {

        if (err) {
          console.error('Error inserting data: ', err);
          res.status(500).send('Server error');
          return;
        }
      })

      res.status(200).send("Sucessfully signed up!");

    });
  } catch (error) {
    console.log("Error! ", error);
    res.status(500).send('Error');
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



exports.getRequestByGuideId = (req, res) => {
  try {
    const { guideId } = req.params;
    const sql = 'SELECT * FROM Requests where guideId=?';
    pool.query(sql, [guideId], (err, result) => {
      if (err) {
        console.log('Error getting Request by guideid', err);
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

exports.getRequestByStudentId = (req, res) => {
  try {
    const { studentId } = req.params;
    const sql = 'SELECT * FROM Requests where studentId=?';
    pool.query(sql, [studentId], (err, result) => {
      if (err) {
        console.log('Error getting Request by studentId', err);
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
exports.updateRequestDecision = async (req, res) => {
  const { studentId, guideId } = req.params;
  const { decision } = req.body;

  try {
    // Start a transaction
    await query('START TRANSACTION');

    // Check if the request exists
    const request = await query('SELECT * FROM Requests WHERE studentId = ? AND guideId = ?', [studentId, guideId]);

    if (request.length === 0) {
      // Rollback transaction if request not found
      await query('ROLLBACK');
      return res.status(404).json({ error: 'Request not found' });
    }

    if (decision === 1) {
      // Accept this request and reject all other requests from the same student
      await query('UPDATE Requests SET acceptance = 1 WHERE studentId = ? AND guideId = ?', [studentId, guideId]);
      await query('UPDATE Requests SET acceptance = 2 WHERE studentId = ? AND guideId != ?', [studentId, guideId]);

      // Update guide availability
      const result = await query('UPDATE Guide SET availability = availability - 1 WHERE userId = ?', [guideId]);
      if (result.affectedRows === 0) {
        await query('ROLLBACK');
        return res.status(500).json({ error: 'Failed to update guide availability' });
      }

      const taskId = 't' + uniqid()
      const taskName = 'Final Submission'
      const description = 'Submit a final dissertation paper including all the approved tasks submission.'
      const priority = 'High'
      const finalSub = await query('INSERT INTO Tasks ( taskId, userId, taskName,	description, priority) VALUES (?,?,?,?,?)', [taskId, studentId, taskName, description, priority])
      if (finalSub.length === 0) {
        // Rollback transaction if request not found
        await query('ROLLBACK');
        return res.status(404).json({ error: 'Request not found' });
      }
      // Add or update guideId in the Dissertation table
      const dissertation = await query('SELECT * FROM Dissertations WHERE studentId = ?', [studentId]);
      if (dissertation.length > 0) {
        const updateResult = await query('UPDATE Dissertations SET guideId = ?, status = ? WHERE studentId = ?', [guideId, "started", studentId]);
        if (updateResult.affectedRows === 0) {
          await query('ROLLBACK');
          return res.status(500).json({ error: 'Failed to update dissertation' });
        }
      } else {
        const insertResult = await query('INSERT INTO Dissertations (studentId, guideId) VALUES (?, ?)', [studentId, guideId]);
        if (insertResult.affectedRows === 0) {
          await query('ROLLBACK');
          return res.status(500).json({ error: 'Failed to insert dissertation' });
        }
      }

      // Commit the transaction if all queries succeed
      await query('COMMIT');
      return res.json({ message: 'Request accepted, other requests rejected, and guide availability updated' });

    } else if (decision === 2) {
      // Reject the request
      await query('UPDATE Requests SET acceptance = 2 WHERE studentId = ? AND guideId = ?', [studentId, guideId]);

      // Commit the transaction
      await query('COMMIT');
      return res.json({ message: 'Request rejected' });

    } else {
      // Rollback transaction for invalid decision
      await query('ROLLBACK');
      return res.status(400).json({ error: 'Invalid decision' });
    }

  } catch (error) {
    // Rollback transaction in case of an error
    await query('ROLLBACK');
    console.error('Error updating request:', error);
    return res.status(500).json({ error: 'An error occurred while updating the request' });
  }
};

exports.addTask = (req, res) => {
  const { taskName, description, startDate, endDate, priority, status, maxCredits, guideId } = req.body;
  const { userId } = req.params;
  const taskId = 't' + uniqid()
  try {
    const sql = 'INSERT INTO Tasks ( taskId,userId,guideId, taskName,	description,	startDate,	endDate,	priority,	status,	maxCredits) VALUES (?,?,?,?,?,?,?,?,?,?)';
    pool.query(sql, [taskId, userId, guideId, taskName, description, startDate, endDate, priority, status, maxCredits], (err, result) => {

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

};
exports.getAllTaskByUserId = (req, res) => {
  try {
    const { userId } = req.params;
    const sql = 'SELECT * FROM Tasks where userId=?';
    pool.query(sql, [userId], (err, result) => {
      if (err) {
        console.log('Error getting Task by studentid', err);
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
exports.getTaskById = (req, res) => {
  try {
    const { userId, taskId } = req.params;
    const sql = 'SELECT * FROM Tasks where taskId=?';
    pool.query(sql, [taskId], (err, result) => {
      if (err) {
        console.log('Error getting Task by taskId', err);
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
exports.editTask = async (req, res) => {
  const { taskName, description, startDate, endDate, priority, maxCredits } = req.body;
  const { status } = 'Pending';
  try {
    const sql = 'UPDATE Tasks SET taskName=?,	description=?,	startDate=?,	endDate=?,	priority=?,	status=?,	maxCredits=? WHERE taskId=?';
    pool.query(sql, [taskName, description, startDate, endDate, priority, status, maxCredits, req.params.taskId], (err, result) => {

      if (err) {
        console.error('Error updating Task data: ', err);
        res.status(500).send('Server error');
        return;
      }
      res.status(200).send('Task Updated successfully!');
    });
  } catch (error) {
    console.log("Error! ", error)
    res.status(500).send('Error!')
  }
};

exports.deleteTask = async (req, res) => {
  const { taskId } = req.params;

  try {
    // Check if the task exists for the given student

    const task = pool.query('SELECT * FROM Tasks WHERE  taskId = ?', [taskId]);
    console.log(task)
    if (task.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Delete the task
    pool.query('DELETE FROM Tasks WHERE  taskId = ?', [taskId], (err, result) => {
      if (err) {
        console.error('Error updating task: ', err);
        res.status(500).send('Server error');
        return;
      }

      // Send the response after both operations are successful
      res.status(200).send('Submission added and task updated successfully!');
    });

  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ error: 'Server error, unable to delete task' });
  }
};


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

    })

  } catch (error) {
    console.error('Error in getDissertations:', error);
    res.status(500).send('Error');
  }
}

exports.addRequest = async (req, res) => {
  const { studentId, guideId } = req.params;
  try {
    const sql = 'INSERT INTO Requests (studentId, guideId) VALUES (?,?)';
    pool.query(sql, [studentId, guideId], (err, result) => {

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

exports.addTools = async (req, res) => {
  const { toolName, description, quantity, location } = req.body;
  const toolId = 'tool' + uniqid();

  try {
    const sql = 'INSERT INTO Tools (toolId , toolName,	description,	quantity,		location) VALUES (?,?,?,?,?)';
    pool.query(sql, [toolId, toolName, description, quantity, location,], (err, result) => {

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

exports.getTools = async (req, res) => {
  try {
    const sql = 'SELECT * FROM Tools';
    pool.query(sql, (err, result) => {
      if (err) {
        console.log('Error getting tools:', err);
        res.status(500).send('Server error');
        return;
      }
      res.json(result);
    });
  } catch (error) {
    console.error('Error in gettools:', error);
    res.status(500).send('Error');
  }
};

exports.reserveTool = async (req, res) => {
  const { reservedQuantity, reservationDate, returnDate } = req.body;
  const { userId, toolId } = req.params;
  const reservationId = 'reserve' + uniqid();
  const actionDate = new Date();

  try {
    const sql = 'INSERT INTO Reservations (reservationId,userId,toolId,reservedQuantity,reservationDate,actionDate,returnDate) VALUES (?,?,?,?,?,?,?)';
    pool.query(sql, [reservationId, userId, toolId, reservedQuantity, reservationDate, actionDate, returnDate], (err, result) => {

      if (err) {
        console.error('Error inserting reservation data: ', err);
        res.status(500).send('Server error');
        return;
      }
      res.status(200).send('Reserved successfully!');
    });
  } catch (error) {
    console.log("Error! ", error)
    res.status(500).send('Error!')
  }
}

exports.getReservation = async (req, res) => {
  try {
    const { userId } = req.params;
    const sql = 'SELECT * FROM Reservations WHERE userId = ?';
    pool.query(sql, [userId], (err, result) => {
      if (err) {
        console.log('Error getting reservation:', err);
        res.status(500).send('Server error');
        return;
      }
      res.json(result);
    });
  } catch (error) {
    console.error('Error in getReservation:', error);
    res.status(500).send('Error');
  }
};

exports.getReserveToolsByToolId = async (req, res) => {
  try {
    const { toolId } = req.params;
    const sql = 'SELECT * FROM Tools where toolId=? ';
    pool.query(sql, [toolId], (err, result) => {
      if (err) {
        console.log('Error getting tools:', err);
        res.status(500).send('Server error');
        return;
      }
      res.json(result);
    });
  } catch (error) {
    console.error('Error in getTools:', error);
    res.status(500).send('Error');
  }
}
exports.getReservationById = async (req, res) => {
  try {
    const { reservationId } = req.params;
    const sql = 'SELECT * FROM Reservations where reservationId=? ';
    pool.query(sql, [reservationId], (err, result) => {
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

exports.editReserveStatus = async (req, res) => {
  // const { taskName, description, startDate, endDate, priority, maxCredits } = req.body;
  const { status } = req.body;
  const { reservationId } = req.params;
  const { actionDate } = new Date();
  try {
    const sql = 'UPDATE Reservations SET status=?,	actionDate=? WHERE reservationId=?';
    pool.query(sql, [status, actionDate, reservationId], (err, result) => {

      if (err) {
        console.error('Error updating Task data: ', err);
        res.status(500).send('Server error');
        return;
      }
      res.status(200).send('Task Updated successfully!');
    });
  } catch (error) {
    console.log("Error! ", error)
    res.status(500).send('Error!')
  }
};

exports.addTemplates = async (req, res) => {
  const { title, adminId, filename, filetype, domain, author } = req.body;
  const templateId = 'temp' + uniqid();

  try {
    const sql = 'INSERT INTO Templates (templateId ,adminId,  title, author,	filename,	filetype, domain) VALUES (?,?,?,?,?,?,?)';
    pool.query(sql, [templateId, adminId, title, author, filename, filetype, domain], (err, result) => {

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

exports.getTemplates = async (req, res) => {
  try {
    //const {userId} = req.params;
    const sql = 'SELECT * FROM Templates ';
    pool.query(sql, (err, result) => {
      if (err) {
        console.log('Error getting reservation:', err);
        res.status(500).send('Server error');
        return;
      }
      res.json(result);
    });
  } catch (error) {
    console.error('Error in getReservation:', error);
    res.status(500).send('Error');
  }
};

exports.getTemplateById = async (req, res) => {
  try {
    const { templateId } = req.params;
    const sql = 'SELECT * FROM Templates where templateId=? ';
    pool.query(sql, [templateId], (err, result) => {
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

exports.getProgress = async (req, res) => {
  try {
    const { userId } = req.params;
    const sql = `
SELECT 
    ROUND((COALESCE(SUM(CASE WHEN s.status = 'Approved' THEN s.credits END), 0) / SUM(t.maxCredits)) * 100,2) AS crProgressPercentage,
    ROUND((COALESCE(COUNT(CASE WHEN t.status = 'Approved' THEN 1 WHEN t.status = 'Delayed Approval' THEN 1 END), 0) / COUNT(*)) * 100,2) AS completionPercent,
    ROUND((
        (COALESCE(SUM(s.credits), 0) / SUM(t.maxCredits)) * 100 + 
        (COUNT(CASE WHEN s.status = 'approved' THEN 1 END) / COUNT(t.taskId)) * 100
    ) / 2,2) AS overallProgressPercentage
FROM 
    Tasks t 
LEFT JOIN 
    Submissions s ON t.taskId = s.taskId AND s.userId = ?
WHERE 
    s.userId = ? OR s.userId IS NULL;
`;

    pool.query(sql, [userId, userId], (err, result) => {
      if (err) {
        console.log('Error getting progress', err);
        res.status(500).send('Server error');
        return;
      }
      res.json(result);
    });
  } catch (error) {
    console.error('Error in getting Progress', error);
    res.status(500).send('Error');
  }
}
