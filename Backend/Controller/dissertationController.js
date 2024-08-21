const pool = require('../config/dbconnection');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const multer = require('multer');
const path = require('path');
const uniqid = require('uniqid');
const cloudinary = require('cloudinary').v2;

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

exports.guideRegistration = async (req, res) => {
  const { userId, name, uid, gender, number, qualification, department, experience, specialization, about, image } = req.body;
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

    const sql = 'INSERT INTO Guide (userId,name,image,uid,gender,number,qualification,department,experience,specialization,about) VALUES (?,?,?,?,?,?,?,?,?,?,?)';
    pool.query(sql, [userId, name, image_id, uid, gender, number, qualification, department, experience, specialization, about], (err, result) => {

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

exports.studentRegistration = async (req, res) => {
  const { userId, name, gender, prn, degree, branch, number, passingYear, image } = req.body;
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

    const sql = 'INSERT INTO Student (userId,name,image,gender,prn,degree,branch,number,passingYear) VALUES (?,?,?,?,?,?,?,?,?)';
    pool.query(sql, [userId, name, image_id, gender, prn, degree, branch, number, passingYear], (err, result) => {
      if (err) {
        console.error('Error inserting data: ', err);
        res.status(500).send('Server error');
        return;
      }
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
      const sql = 'SELECT * FROM Guide where userId=?';
      pool.query(sql, [userId], (err, result) => {
        if (err) {
          console.log('Error getting Guide by id', err);
          res.status(500).send('Server error');
          return;
        }
        res.json(result);
      });
    } else if (userId.startsWith('s')) {
      const sql = 'SELECT * FROM Student where userId=?';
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

exports.getGuides = (req, res) => {
  try {
    const sql = 'SELECT * FROM Guide';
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

exports.getStudents = (req, res) => {
  try {
    const sql = 'SELECT * FROM Student';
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
    const sql = 'SELECT * FROM Guide where userId=?';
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

exports.getStudentById = (req, res) => {
  try {
    const { userId } = req.params;
    const sql = 'SELECT * FROM Student where userId=?';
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

      console.log('Notes:', notesResult);
      console.log('Events:', eventsResult);

      res.status(200).json({
        notes: notesResult,
        events: eventsResult
      });
    });
  });


}

exports.scheduleForDate = (req, res) => {
  const { userId, date } = req.params;

  const sql1 = 'SELECT * FROM Notes WHERE userId = ? AND date = ?';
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

exports.addNote = (req, res) => {
  const { note, date } = req.body;
  const { userId } = req.params;
  const noteId = uniqid()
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

}

exports.addEvent = (req, res) => {
  const { event, from, to, description, notify } = req.body;
  const { userId } = req.params;
  const eventId = uniqid()

  const sql = 'INSERT INTO Events (eventId, userId, eventName, startDate, endDate, description, notify) VALUES (?,?,?,?,?,?,?)';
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
  const { userId, noteId } = req.params;
  const { event, from, to } = req.body;

  const sql = 'UPDATE Events SET note = ? WHERE userId = ? AND eventId = ?';

  pool.query(sql, [note, userId, eventId], (err, result) => {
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

}