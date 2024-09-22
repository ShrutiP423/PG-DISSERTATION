require('dotenv').config();
const pool = require('../config/dbconnection');
const bcrypt = require('bcryptjs');
const exp = require('constants');
const { validationResult } = require('express-validator');
const multer = require('multer');
const path = require('path');
const uniqid = require('uniqid');
const cloudinary = require('cloudinary').v2;
const util = require('util');
const axios = require('axios');
const querystring = require('querystring');
const tokenURL = 'https://zoom.us/oauth/token';
const clientId = process.env.ZOOM_CLIENT_ID;
const clientSecret = process.env.ZOOM_CLIENT_SECRET;
const redirectURI = process.env.REDIRECT_URI;
const KJUR = require('jsrsasign');
const jwt = require('jsonwebtoken');

exports.getAuthUrl = (req, res) => {
  const authURL = 'https://zoom.us/oauth/authorize';
  const authorizeUrl = `${authURL}?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectURI)}`;
  res.redirect(authorizeUrl);
}
exports.getCallback = (req, res) => {
  const authorizationCode = req.query.code;

  if (!authorizationCode) {
    console.error('Authorization code not provided by Zoom');
    return res.status(400).send('Authorization code not provided. Please try again.');
  }

  axios.post(tokenURL, querystring.stringify({
    grant_type: 'authorization_code',
    code: authorizationCode,
    redirect_uri: redirectURI
  }), {
    auth: {
      username: clientId,
      password: clientSecret
    },
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  })
    .then(tokenResponse => {
      const { access_token, refresh_token, expires_in } = tokenResponse.data;
      const now = Date.now() / 1000; // Current time in seconds
      const tokenExpiry = now + expires_in; // Calculate the token expiry time

      pool.query(
        "INSERT INTO zoomTokens (accessToken, refreshToken, expiresIn, tokenExpiry) VALUES (?,?,?,?)",
        [access_token, refresh_token, expires_in, tokenExpiry],
        (err, result) => {
          if (err) {
            console.error('Error updating tokens in database:', err);
            return res.status(500).send('Internal Server Error');
          }
          console.log('Tokens updated successfully:', tokenResponse.data);
          res.status(200).send({ success: "success" });
        }
      );
    })
    .catch(error => {
      console.error('Error exchanging authorization code:', error.response ? error.response.data : error.message);
      res.status(500).send('Failed to exchange authorization code for an access token. Please try again.');
    });
};

exports.refreshToken = (req, res) => {
  pool.query("SELECT * FROM zoomTokens LIMIT 1", (err, rows) => {
    if (err) {
      console.error('Error selecting tokens from database:', err);
      return res.status(500).send('Internal Server Error');
    }

    if (!rows || rows.length === 0) {
      return res.status(400).send('No tokens found in the database');
    }

    const { refreshToken } = rows[0];

    axios.post(tokenURL, querystring.stringify({
      grant_type: 'refresh_token',
      refresh_token: refreshToken
    }), {
      auth: {
        username: clientId,
        password: clientSecret
      },
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    })
      .then(tokenResponse => {
        const { access_token, refresh_token, expires_in } = tokenResponse.data;
        const now = Date.now() / 1000; // Current time in seconds
        const tokenExpiry = now + expires_in; // Calculate the token expiry time

        pool.query(
          "UPDATE zoomTokens SET accessToken = ?, refreshToken = ?, expiresIn = ?, tokenExpiry=?",
          [access_token, refresh_token, expires_in, tokenExpiry],
          (err, result) => {
            if (err) {
              console.error('Error updating tokens in database:', err);
              return res.status(500).send('Internal Server Error');
            }
            console.log('Tokens refreshed and updated successfully:', tokenResponse.data);
          }
        );
      })
      .catch(error => {
        console.error('Error refreshing access token:', error.response ? error.response.data : error.message);
        res.status(500).send('Failed to refresh access token. Please try again.');
      });
  });
};

async function ensureValidAccessToken() {
  return new Promise((resolve, reject) => {
    pool.query("SELECT * FROM zoomTokens LIMIT 1", async (err, rows) => {
      if (err) return reject(err);

      if (!rows || rows.length === 0) return reject(new Error('No tokens found in the database'));

      const { accessToken, refreshToken, expiresIn, tokenExpiry } = rows[0];

      // Check if the token is expired
      const now = Date.now() / 1000; // Current time in seconds
      if (now < tokenExpiry) {
        // Token is still valid
        return resolve(accessToken);
      }

      // Token has expired, refresh it
      try {
        pool.query("SELECT * FROM zoomTokens LIMIT 1", (err, rows) => {
          if (err) {
            console.error('Error selecting tokens from database:', err);
            return res.status(500).send('Internal Server Error');
          }

          if (!rows || rows.length === 0) {
            return res.status(400).send('No tokens found in the database');
          }

          const { refreshToken } = rows[0];

          axios.post(tokenURL, querystring.stringify({
            grant_type: 'refresh_token',
            refresh_token: refreshToken
          }), {
            auth: {
              username: clientId,
              password: clientSecret
            },
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded'
            }
          })
            .then(tokenResponse => {
              const { access_token, refresh_token, expires_in } = tokenResponse.data;
              const now = Date.now() / 1000; // Current time in seconds
              const tokenExpiry = now + expires_in; // Calculate the token expiry time

              pool.query(
                "UPDATE zoomTokens SET accessToken = ?, refreshToken = ?, expiresIn = ?, tokenExpiry=?",
                [access_token, refresh_token, expires_in, tokenExpiry],
                (err, result) => {
                  if (err) {
                    console.error('Error updating tokens in database:', err);
                    return res.status(500).send('Internal Server Error');
                  }
                  console.log('Tokens refreshed and updated successfully:', tokenResponse.data);
                }
              ); resolve(access_token);
            })
            .catch(error => {
              console.error('Error refreshing access token:', error.response ? error.response.data : error.message);
              res.status(500).send('Failed to refresh access token. Please try again.');
            });
        });

      } catch (error) {
        reject(error);
      }
    });
  });
}

async function refreshZoomToken() {
  return axios.post('http://localhost:5000/auth/zoom/refresh-token')
    .then(response => response.data.accessToken)
    .catch(error => {
      throw new Error('Failed to refresh access token');
    });
}
const scheduleZoomMeeting = async (accessToken, topic, agenda, start, duration, timezone) => {
  const meetingData = {
    topic: topic,
    type: 2, // Scheduled meeting
    start_time: start, // Example date
    duration: duration, // Duration in minutes
    timezone: timezone,
    agenda: agenda,
    settings: {
      host_video: true,
      participant_video: true,
      join_before_host: true,
      mute_upon_entry: false,
      watermark: false,
      audio: 'both',
      auto_recording: 'none',
      enforce_login: false
    }
  };

  const meetingUrl = `https://api.zoom.us/v2/users/me/meetings`; // Using 'me' to refer to your account
  const meetingHeaders = {
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json'
  };

  try {
    const response = await axios.post(meetingUrl, meetingData, { headers: meetingHeaders });
    return response.data; // Contains join_url, start_url, etc.
  } catch (error) {
    console.error('Error creating meeting:', error.message);
    throw error;
  }
};
exports.scheduleMeetingsForUsers = async (req, res) => {
  const userId = req.params.userId;
  const { topic, agenda, start, duration, timezone } = req.body;
  try {
    const accessToken = await ensureValidAccessToken();

    const meetingData = await scheduleZoomMeeting(accessToken, topic, agenda, start, duration, timezone);

    // Save meeting details to the database
    pool.query(
      'INSERT INTO meet (userId, meetId, start_url, join_url) VALUES (?,?,?,?)',
      [userId, meetingData.id, meetingData.start_url, meetingData.join_url],
      (err, results) => {
        if (err) {
          console.error(`Error saving meeting details for user ${userId}:`, err.message);
          return res.status(500).send('Internal Server Error');
        }
        console.log(`Meeting scheduled for user ${userId} with result:`, results);
        res.status(200).send({ success: 'Meeting scheduled successfully' });
      }
    );
  } catch (error) {
    console.error(`Failed to schedule meeting for user ${userId}:`, error.message);
    res.status(500).send('Failed to schedule meeting. Please try again.');
  }
};

exports.getUserMeetings = async (req, res) => {
  try {
    // Extract userId from the request parameters
    const { userId } = req.params;
    const accessToken = await ensureValidAccessToken();

    // Query the database to get meeting IDs for the given userId
    pool.query("SELECT meetId FROM meet WHERE userId = ?", [userId], async (err, rows) => {
      if (err) {
        console.error('Error fetching meeting IDs from database:', err);
        return res.status(500).send('Internal Server Error');
      }
      if (!rows || rows.length === 0) {
        return res.status(404).send('No meetings found for the given user');
      }

      // Extract meeting IDs from the database query results
      const meetingIds = rows.map(row => row.meetId);
      console.log(meetingIds)
      // Query the database to get the access token


      // Construct a list of promises for fetching meeting details
      const meetingPromises = meetingIds.map(meetingId => {
        const meetingUrl = `https://api.zoom.us/v2/meetings/${meetingId}`;
        const meetingHeaders = {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        };

        return axios.get(meetingUrl, { headers: meetingHeaders });
      });

      try {
        // Wait for all the meeting detail requests to complete
        const meetingResponses = await Promise.all(meetingPromises);

        // Extract meeting data from responses
        const meetings = meetingResponses.map(response => response.data);

        // Send back the meeting details
        res.json(meetings);
      } catch (apiError) {
        console.error('Error calling Zoom API:', apiError.message);
        console.error('Error details:', apiError.response ? apiError.response.data : apiError.stack);
        res.status(500).json({ error: 'Error getting meeting details from Zoom' });
      }
    });
  } catch (error) {
    console.error('Unexpected error:', error.message);
    console.error('Error details:', error.stack);
    res.status(500).json({ error: 'Unexpected error occurred' });
  }
}

exports.joinUrl = async (req, res) => {
  const { meetingNumber, role } = req.body;

  const iat = Math.floor(new Date().getTime() / 1000) - 30;
  const exp = iat + 60 * 60 * 2;

  const oHeader = { alg: 'HS256', typ: 'JWT' };

  const oPayload = {
    sdkKey: clientId,
    mn: meetingNumber,
    role: role,
    iat: iat,
    exp: exp,
    appKey: clientId,
    tokenExp: iat + 60 * 60 * 2,
  };

  const sHeader = JSON.stringify(oHeader);
  const sPayload = JSON.stringify(oPayload);
  const sdkSecretBase64 = Buffer.from(clientSecret).toString('base64');
  const signature = KJUR.jws.JWS.sign('HS256', sHeader, sPayload, sdkSecretBase64);
  console.log(signature)
  res.json({ signature: signature });
}

exports.getZakToken = async (req, res) => {
  try {
    const accessToken = await ensureValidAccessToken();
    const response = await axios.get(`https://api.zoom.us/v2/users/me/token`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      },
      params: {
        type: 'zak'
      }
    });
    res.json({ token: response.data.token });
  } catch (error) {
    console.error('Error fetching ZAK token:', error.response ? error.response.data : error.message);
  }
};

exports.getSignature = async (req, res) => {
  const { meetingNumber, role } = req.body;
  const sdkKey = clientId;
  const sdkSecret = clientSecret;

  const iat = Math.floor(Date.now() / 1000) - 30;
  const exp = iat + 60 * 60 * 2; // Token expires in 2 hours

  const payload = {
    sdkKey: sdkKey,
    mn: meetingNumber,
    role: role,
    iat: iat,
    exp: exp,
    appKey: sdkKey,
    tokenExp: exp,
  };

  const signature = jwt.sign(payload, sdkSecret, { algorithm: 'HS256' });
  res.json({ signature });
}


const query = util.promisify(pool.query).bind(pool);
exports.homepage = async (req, res) => {
  res.send("Hello")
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
        pool.query(sql, [userId, username, email, final_password, roles], (err, result) => {
          if (err) {
            console.error('Error inserting data:', err);
            return res.status(500).json({ message: 'Error inserting data.' });
          }
          return res.status(200).json({ success: true, userId: userId });
        });
      });
    });
  });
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
      pool.query(sql1, [name, number, gender, image, college, department, userId], (err, result) => {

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

      pool.query(sql1, [name, number, gender, image, college, branch, userId], (err, result) => {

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
    if (userId.startsWith('g')) {
      const sql = `SELECT * FROM User u INNER JOIN Guide g ON u.userId = g.userId WHERE u.userId = ?`;
      pool.query(sql, [userId], (err, result) => {
        if (err) {
          console.log('Error getting Guide by id', err);
          res.status(500).send('Server error');
          return;
        }
        res.json(result);
      });
    } else if (userId.startsWith('s')) {
      const sql = `SELECT * FROM User u INNER JOIN Student s ON u.userId = s.userId WHERE u.userId = ?`;
      pool.query(sql, [userId], (err, result) => {
        if (err) {
          console.log('Error getting student by id', err);
          res.status(500).send('Server error');
          return;
        }
        res.json(result);
      })
    } else {
      return res.status(400).json({ error: 'Invalid userId format' });
    }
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

exports.addCollege = (req, res) => {
  const { collegeName } = req.body;
  const collegeId = 'c' + uniqid()
  const sql = 'INSERT INTO College (collegeId, collegeName) VALUES (?,?)';
  pool.query(sql, [collegeId, collegeName], (err, result) => {
    if (err) {
      console.error('Error inserting data: ', err);
      res.status(500).send('Server error');
      return;
    }
    res.status(200).send('College added successfully!');
  });
}
exports.getColleges = (req, res) => {
  try {
    const sql = 'SELECT * FROM College';
    pool.query(sql, (err, result) => {
      if (err) {
        console.log('Error getting colleges', err);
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
exports.getCollegeById = (req, res) => {
  try {
    const { collegeId } = req.params;
    const sql = 'SELECT * FROM College where collegeId=?';
    pool.query(sql, [collegeId], (err, result) => {
      if (err) {
        console.log('Error getting college by collegeid', err);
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
exports.updateCollege = (req, res) => {
  const { collegeId } = req.params;
  const { collegeName } = req.body;

  const sql = 'UPDATE College SET collegeName = ? WHERE collegeId = ?';

  pool.query(sql, [collegeName, collegeId], (err, result) => {
    if (err) {
      console.error('Error updating note:', err);
      res.status(500).send('Server error');
      return;
    }

    if (result.affectedRows === 0) {
      res.status(404).send('College not found');
      return;
    }

    res.status(200).send('College updated successfully');
  });
}
exports.deleteCollege = (req, res) => {
  const { collegeId } = req.params;

  const sql = 'DELETE FROM College WHERE collegeId = ?';

  pool.query(sql, [collegeId], (err, result) => {
    if (err) {
      console.error('Error deleting note:', err);
      res.status(500).send('Server error');
      return;
    }

    if (result.affectedRows === 0) {
      res.status(404).send('College not found');
      return;
    }

    res.status(200).send('College deleted successfully');
  });
}

exports.addDepartment = (req, res) => {
  const { departmentName } = req.body;
  const { collegeId } = req.params;
  const departmentId = 'n' + uniqid()
  const sql = 'INSERT INTO Departments (departmentId, departmentName, collegeId) VALUES (?,?,?)';
  pool.query(sql, [departmentId, departmentName, collegeId], (err, result) => {
    if (err) {
      console.error('Error inserting data: ', err);
      res.status(500).send('Server error');
      return;
    }
    res.status(200).send('Department added successfully!');
  });
}
exports.getDepartments = (req, res) => {
  try {
    const sql = 'SELECT * FROM Departments';
    pool.query(sql, (err, result) => {
      if (err) {
        console.log('Error getting departments', err);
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
exports.getDepartmentsByCollege = (req, res) => {
  try {
    const { collegeId } = req.params;
    const sql = 'SELECT * FROM Departments WHERE collegeId=?';
    pool.query(sql, [collegeId], (err, result) => {
      if (err) {
        console.log('Error getting department by collegeId', err);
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
exports.getDepartmentsById = (req, res) => {
  try {
    const { departmentId } = req.params;
    const sql = 'SELECT * FROM Departments where departmentId=?';
    pool.query(sql, [departmentId], (err, result) => {
      if (err) {
        console.log('Error getting department by departmentId', err);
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
exports.updateDepartment = (req, res) => {
  const { departmentId } = req.params;
  const { departmentName } = req.body;

  const sql = 'UPDATE Departments SET departmentName = ? WHERE departmentId = ?';

  pool.query(sql, [departmentName, departmentId], (err, result) => {
    if (err) {
      console.error('Error updating note:', err);
      res.status(500).send('Server error');
      return;
    }

    if (result.affectedRows === 0) {
      res.status(404).send('Department not found');
      return;
    }

    res.status(200).send('Department updated successfully');
  });

}
exports.deleteDepartment = (req, res) => {
  const { departmentId } = req.params;

  const sql = 'DELETE FROM Departments WHERE departmentId = ?';

  pool.query(sql, [departmentId], (err, result) => {
    if (err) {
      console.error('Error deleting note:', err);
      res.status(500).send('Server error');
      return;
    }

    if (result.affectedRows === 0) {
      res.status(404).send('Department not found');
      return;
    }

    res.status(200).send('Department deleted successfully');
  });
}


exports.schedule = (req, res) => {
  const { userId } = req.params;

  const sql1 = 'SELECT * FROM Notes WHERE userId = ?';
  const sql2 = 'SELECT * FROM Events WHERE userId = ?';

  pool.query(sql1, [userId], (err, notesResult) => {
    if (err) {
      console.error('Error retrieving data from Notes:', err);
      res.status(500).send('Server error');
      return;
    }

    pool.query(sql2, [userId], (err, eventsResult) => {
      if (err) {
        console.error('Error retrieving data from Events:', err);
        res.status(500).send('Server error');
        return;
      }

      // console.log('Notes:', notesResult);
      // console.log('Events:', eventsResult);

      res.status(200).json({
        notes: notesResult,
        events: eventsResult
      });
    });
  });


}

exports.scheduleForDate = (req, res) => {
  const { userId, date } = req.params;

  const sql1 = `SELECT *, DATE_FORMAT(date, '%Y-%m-%d') as date
  FROM Notes 
  WHERE userId = ? AND DATE_FORMAT(date, '%Y-%m-%d') = ?`;

  const sql2 = 'SELECT * FROM Events WHERE userId = ? AND ? BETWEEN DATE(startDate) AND DATE(endDate)';

  pool.query(sql1, [userId, date], (err, notesResult) => {
    if (err) {
      console.error('Error retrieving data from Notes:', err);
      res.status(500).send('Server error');
      return;
    }

    pool.query(sql2, [userId, date], (err, eventsResult) => {
      if (err) {
        console.error('Error retrieving data from Events:', err);
        res.status(500).send('Server error');
        return;
      }

      console.log('Notes:', notesResult);
      console.log('Events:', eventsResult);

      res.status(200).json({
        notes: notesResult,
        events: eventsResult
      });
    });
  });



}

exports.scheduleByDate = async (req, res) => {
  const { userId } = req.params;

  const sqlNotes = 'SELECT DISTINCT DATE_FORMAT(date, "%Y-%m-%d") AS date FROM Notes WHERE userId = ?';
  const sqlEvents = 'SELECT DISTINCT DATE_FORMAT(startDate, "%Y-%m-%d") AS startDate, DATE_FORMAT(endDate, "%Y-%m-%d") AS endDate FROM Events WHERE userId = ?';

  let noteDatesRaw;
  let eventDatesRaw;

  // Fetch dates from Notes
  pool.query(sqlNotes, [userId], (err, result) => {
    if (err) {
      console.error('Error fetching note dates: ', err);
      res.status(500).send('Server error');
      return;
    }
    noteDatesRaw = result;

    // Fetch start and end dates from Events
    pool.query(sqlEvents, [userId], (err, result) => {
      if (err) {
        console.error('Error fetching event dates: ', err);
        res.status(500).send('Server error');
        return;
      }
      eventDatesRaw = result;

      // Ensure noteDatesRaw and eventDatesRaw are arrays
      const noteDates = Array.isArray(noteDatesRaw) ? noteDatesRaw : [noteDatesRaw];
      const eventDates = Array.isArray(eventDatesRaw) ? eventDatesRaw : [eventDatesRaw];

      // Combine the dates from Notes
      let allDates = noteDates.map(row => row.date);

      // Generate dates between startDate and endDate for each event
      eventDates.forEach(({ startDate, endDate }) => {
        let currentDate = new Date(startDate);
        const end = new Date(endDate);

        while (currentDate <= end) {
          allDates.push(new Date(currentDate).toISOString().split('T')[0]); // Convert to YYYY-MM-DD format
          currentDate.setDate(currentDate.getDate() + 1); // Move to the next day
        }
      });

      // Remove duplicates
      allDates = [...new Set(allDates)];

      // Sort dates
      allDates.sort();

      res.status(200).json(allDates);
    });
  });


}


exports.addNote = (req, res) => {
  const { note, date } = req.body;
  const { userId } = req.params;
  const noteId = 'n' + uniqid()
  const sql = 'INSERT INTO Notes (noteId, userId, date, note) VALUES (?,?,?,?)';
  pool.query(sql, [noteId, userId, date, note], (err, result) => {
    if (err) {
      console.error('Error inserting data: ', err);
      res.status(500).send('Server error');
      return;
    }
    res.status(200).send('Note added successfully!');
  });
}

exports.updateNote = (req, res) => {
  const { userId, noteId } = req.params;
  const { note } = req.body;

  const sql = 'UPDATE Notes SET note = ? WHERE userId = ? AND noteId = ?';

  pool.query(sql, [note, userId, noteId], (err, result) => {
    if (err) {
      console.error('Error updating note:', err);
      res.status(500).send('Server error');
      return;
    }

    if (result.affectedRows === 0) {
      res.status(404).send('Note not found');
      return;
    }

    res.status(200).send('Note updated successfully');
  });
}

exports.deleteNote = (req, res) => {
  const { userId, noteId } = req.params;

  const sql = 'DELETE FROM Notes WHERE userId = ? AND noteId = ?';

  pool.query(sql, [userId, noteId], (err, result) => {
    if (err) {
      console.error('Error deleting note:', err);
      res.status(500).send('Server error');
      return;
    }

    if (result.affectedRows === 0) {
      res.status(404).send('Note not found');
      return;
    }

    res.status(200).send('Note deleted successfully');
  });
};

exports.checkNote = (req, res) => {
  const { noteId } = req.params;
  const status = 1

  const sql = 'UPDATE Notes SET status = ? WHERE noteId = ?';
  pool.query(sql, [status, noteId], (err, result) => {
    if (err) {
      console.error('Error inserting data: ', err);
      res.status(500).send('Server error');
      return;
    }
    res.status(200).send('Note completed successfully!');
  });
}

exports.addEvent = (req, res) => {
  const { event, from, to, description, notify } = req.body;
  const { userId } = req.params;
  const eventId = 'e' + uniqid()

  const sql = 'INSERT INTO Events (eventId, userId, event, startDate, endDate, description, notify) VALUES (?,?,?,?,?,?,?)';
  pool.query(sql, [eventId, userId, event, from, to, description, notify], (err, result) => {
    if (err) {
      console.error('Error inserting data: ', err);
      res.status(500).send('Server error');
      return;
    }
    res.status(200).send('Event added successfully!');
  });
}


exports.updateEvent = (req, res) => {
  const { userId, eventId } = req.params;
  const { event, from, to, description, notify, outcome } = req.body;

  let sql = 'UPDATE Events SET ';
  const params = [];

  let updateFields = [];

  if (event !== undefined) {
    updateFields.push('event = ?');
    params.push(event);
  }

  if (from !== undefined) {
    updateFields.push('startDate = ?');
    params.push(from);
  }

  if (to !== undefined) {
    updateFields.push('endDate = ?');
    params.push(to);
  }
  if (description !== undefined) {
    updateFields.push('description = ?');
    params.push(description);
  }
  if (notify !== undefined) {
    updateFields.push('notify = ?');
    params.push(notify);
  }
  if (outcome !== undefined) {
    updateFields.push('outcome = ?');
    params.push(outcome);
  }

  // Check if there are fields to update
  if (updateFields.length === 0) {
    res.status(400).send('No fields to update');
    return;
  }

  // Join the fields with commas and complete the SQL query
  sql += updateFields.join(', ') + ' WHERE eventId = ? AND userId = ?';
  params.push(eventId, userId);
  pool.query(sql, params, (err, result) => {
    if (err) {
      console.error('Error updating note:', err);
      res.status(500).send('Server error');
      return;
    }

    if (result.affectedRows === 0) {
      res.status(404).send('Event not found');
      return;
    }

    res.status(200).send('Update successful');
  });

}

exports.deleteEvent = (req, res) => {
  const { userId, eventId } = req.params;

  const sql = 'DELETE FROM Events WHERE userId = ? AND eventId = ?';

  pool.query(sql, [userId, eventId], (err, result) => {
    if (err) {
      console.error('Error deleting note:', err);
      res.status(500).send('Server error');
      return;
    }

    if (result.affectedRows === 0) {
      res.status(404).send('Note not found');
      return;
    }

    res.status(200).send('Event deleted successfully');
  });
};

exports.checkEvent = (req, res) => {
  const { eventId } = req.params;
  const status = 1

  const sql = 'UPDATE Events SET status = ? WHERE eventId = ?';
  pool.query(sql, [status, eventId], (err, result) => {
    if (err) {
      console.error('Error inserting data: ', err);
      res.status(500).send('Server error');
      return;
    }
    res.status(200).send('Event completed successfully!');
  });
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

exports.getRequestByStudentId=(req,res)=>{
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
  const { taskName, description, startDate, endDate, priority, status, maxCredits } = req.body;
  const { userId } = req.params;
  const taskId = 't' + uniqid()
  try {
    const sql = 'INSERT INTO Tasks ( taskId,userId, taskName,	description,	startDate,	endDate,	priority,	status,	maxCredits) VALUES (?,?,?,?,?,?,?,?,?)';
    pool.query(sql, [taskId, userId, taskName, description, startDate, endDate, priority, status, maxCredits], (err, result) => {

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


exports.addSubmission = async (req, res) => {
  const { title, description, filename } = req.body;
  const { userId, taskId } = req.params;
  const submissionId = 'sub' + uniqid();
  const dateOfSub = new Date()
  // Insert the submission
  const insertSubmissionSql = 'INSERT INTO Submissions (submissionId, taskId, userId, title, summary, date, filename) VALUES (?,?,?,?,?,?,?)';
  pool.query(insertSubmissionSql, [submissionId, taskId, userId, title, description, dateOfSub, filename], (err, result) => {
    if (err) {
      console.error('Error inserting submission: ', err);
      res.status(500).send('Server error');
      return;
    }

    // After successful submission, update the task
    const updateTaskSql = 'UPDATE Tasks SET submissionId = ? WHERE taskId = ?';
    pool.query(updateTaskSql, [submissionId, taskId], (err, result) => {
      if (err) {
        console.error('Error updating task: ', err);
        res.status(500).send('Server error');
        return;
      }

      // Send the response after both operations are successful
      res.status(200).send('Submission added and task updated successfully!');
    });
  });

}

exports.editSubmission = async (req, res) => {
  const { submissionId } = req.params;
  const { title, description, filename } = req.body;
  const dateOfSub = new Date()

  let sql = 'UPDATE Submissions SET ';
  const params = [];

  let updateFields = [];

  if (title !== undefined) {
    updateFields.push('title = ?');
    params.push(title);
  }

  if (description !== undefined) {
    updateFields.push('summary = ?');
    params.push(description);
  }

  updateFields.push('date = ?')
  params.push(dateOfSub)

  if (filename !== undefined) {
    updateFields.push('filename = ?');
    params.push(filename);
  }


  // Check if there are fields to update
  if (updateFields.length === 0) {
    res.status(400).send('No fields to update');
    return;
  }

  // Join the fields with commas and complete the SQL query
  sql += updateFields.join(', ') + ' WHERE submissionId = ?';
  params.push(submissionId);
  console.log(sql)
  pool.query(sql, params, (err, result) => {
    if (err) {
      console.error('Error updating note:', err);
      res.status(500).send('Server error');
      return;
    }

    if (result.affectedRows === 0) {
      res.status(404).send('Submission not found');
      return;
    }

    res.status(200).send('Update successful');
  });
}

exports.getSubmissions = async (req, res) => {
  try {
    const { userId } = req.params;
    const sql = 'SELECT * FROM Submissions where userId=?';
    pool.query(sql, [userId], (err, result) => {
      if (err) {
        console.log('Error getting student by id', err);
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

exports.getSubmissionById = async (req, res) => {
  try {
    const { submissionId } = req.params;
    const sql = 'SELECT * FROM Submissions where submissionId=?';
    pool.query(sql, [submissionId], (err, result) => {
      if (err) {
        console.log('Error getting student by id', err);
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
exports.getSubmissionByTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const sql = 'SELECT * FROM Submissions where taskId=?';
    pool.query(sql, [taskId], (err, result) => {
      if (err) {
        console.log('Error getting student by id', err);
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

exports.addFeedback = async (req, res) => {
  try {
    const { feedback } = req.body;
    const { submissionId } = req.params;
    const updateTaskSql = 'UPDATE Submissions SET feedback = ? WHERE submissionId = ?';
    pool.query(updateTaskSql, [feedback, submissionId], (err, result) => {
      if (err) {
        console.error('Error updating task: ', err);
        res.status(500).send('Server error');
        return;
      }
      res.json(result);
    })
  }
  catch (error) {
    console.error('Error ', error);
    res.status(500).send('Error');
  }
}

exports.addCredits = async (req, res) => {
  try {
    const { status, credits } = req.body;
    const { submissionId } = req.params;
    const updateTaskSql = 'UPDATE Submissions SET status = ?, credits = ? WHERE submissionId = ?';
    pool.query(updateTaskSql, [status, credits, submissionId], (err, result) => {
      if (err) {
        console.error('Error updating task: ', err);
        res.status(500).send('Server error');
        return;
      }

      const sql = 'UPDATE Tasks SET approvalStage = ? WHERE taskId =?'
      res.json(result);
    })
  }
  catch (error) {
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

exports.sendMessage = async (req, res) => {
  try {
    const { senderId, receiverId } = req.params;
    const { message } = req.body;
    const messageId = 'm' + uniqid()
    const timestamp = new Date()
    const sql = 'INSERT INTO Messages (messageId, senderId, receiverId, message, timestamp) VALUES (?,?,?,?,?)';
    pool.query(sql, [messageId, senderId, receiverId, message, timestamp], (err, result) => {
      if (err) {
        console.error('Error inserting data: ', err);
        res.status(500).send('Server error');
        return;
      }
      res.status(200).send('Message sent successfully!');
    })
  } catch (error) {
    console.error('Error in getDissertations:', error);
    res.status(500).send('Error');
  }

}

exports.getMessageBySenderId = async (req, res) => {

  try {
    const { senderId, receiverId } = req.params;
    const sql = "SELECT * FROM Messages WHERE (senderId=? and receiverId=?) or (senderId=? and receiverId=?) ORDER BY TIMESTAMP asc";
    pool.query(sql, [senderId, receiverId, receiverId, senderId], (err, result) => {
      if (err) {
        console.log('Error getting chats:', err);
        res.status(500).send('Server error');
        return;
      }
      res.json(result);
    });
  } catch (error) {
    console.error('Error in getmsg:', error);
    res.status(500).send('Error');
  }
}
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
