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

exports.matchCollege = async (req, res) => {
  const { adminId, userId } = req.params
  try {
    const sql = `
      SELECT 
    CASE 
        WHEN u.collegeId = a.collegeId THEN 1
        ELSE 0
    END AS college_match
FROM 
    User u
JOIN 
    User a 
ON 
    a.userId = ?  
WHERE 
    u.userId = ?;  
`
pool.query(sql, [adminId, userId],(err, result)=>{
  if(err){
    res.status(404).json({message: 'Error occurred.'})
  }
  res.status(200).json(result)
})
  } catch (error) {
    res.status(500).send('Server error')
    console.log('Error in matchClg: ', error)
  }
}