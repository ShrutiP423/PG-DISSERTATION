require('dotenv').config();
const pool = require('../config/dbconnection');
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
// console.log(meetingData)
    // Save meeting details to the database
    pool.query(
      'INSERT INTO meet (userId, meetId, password,topic, agenda, start_time, duration, start_url, join_url) VALUES (?,?,?,?,?,?,?,?,?)',
      [userId, meetingData.id, meetingData.password, meetingData.topic, meetingData.agenda, meetingData.start_time, meetingData.duration, meetingData.start_url, meetingData.join_url],
      (err, results) => {
        if (err) {
          console.error(`Error saving meeting details for user ${userId}:`, err.message);
          return res.status(500).send('Internal Server Error');
        }
        // console.log(`Meeting scheduled for user ${userId} with result:`, results);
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
    pool.query("SELECT * FROM meet WHERE userId = ?", [userId], async (err, meetings) => {
      if (err) {
        console.error('Error fetching meeting IDs from database:', err);
        return res.status(500).send('Internal Server Error');
      }
      // if (!rows || rows.length === 0) {
      //   return res.status(404).send('No meetings found for the given user');
      // }

      // Extract meeting IDs from the database query results
      // const meetingIds = rows.map(row => row.meetId);
      // console.log(meetingIds)
      // Query the database to get the access token


      // Construct a list of promises for fetching meeting details
      // const meetingPromises = meetingIds.map(meetingId => {
      //   const meetingUrl = `https://api.zoom.us/v2/meetings/${meetingId}`;
      //   const meetingHeaders = {
      //     Authorization: `Bearer ${accessToken}`,
      //     'Content-Type': 'application/json'
      //   };

      //   return axios.get(meetingUrl, { headers: meetingHeaders });
      // });

      try {
        // // Wait for all the meeting detail requests to complete
        // const meetingResponses = await Promise.all(meetingPromises);

        // // Extract meeting data from responses
        // const meetings = meetingResponses.map(response => response.data);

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
