const pool = require('../config/dbconnection');
const uniqid = require('uniqid');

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

exports.updateRequestDecision = async (req, res) => {
  const { studentId, guideId } = req.params;
  const { decision } = req.body;

  try {
    // Start a transaction
    pool.query('START TRANSACTION');

    // Check if the request exists
    const request = pool.query('SELECT * FROM Requests WHERE studentId = ? AND guideId = ?', [studentId, guideId]);

    if (request.length === 0) {
      // Rollback transaction if request not found
      pool.query('ROLLBACK');
      return res.status(404).json({ error: 'Request not found' });
    }

    if (decision === 1) {
      // Accept this request and reject all other requests from the same student
      pool.query('UPDATE Requests SET acceptance = 1 WHERE studentId = ? AND guideId = ?', [studentId, guideId]);
      pool.query('UPDATE Requests SET acceptance = 2 WHERE studentId = ? AND guideId != ?', [studentId, guideId]);

      // Update guide availability
      const result = pool.query('UPDATE Guide SET availability = availability - 1 WHERE userId = ?', [guideId]);
      if (result.affectedRows === 0) {
        pool.query('ROLLBACK');
        return res.status(500).json({ error: 'Failed to update guide availability' });
      }

      const startDate = new Date();
      const endDate = new Date();
      endDate.setFullYear(startDate.getFullYear() + 1); // Set end date to one year from now

      const taskId = 't' + uniqid();
      const taskName = 'Final Submission';
      const description = 'Submit a final dissertation paper including all the approved tasks submission.';
      const priority = 'High';

      const finalSub = pool.query(
        'INSERT INTO Tasks (taskId, userId, guideId, taskName, description, endDate, priority) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [taskId, studentId, guideId, taskName, description, endDate, priority]
      );
    
      if (finalSub.affectedRows === 0) {
        // Rollback transaction if task creation failed
        pool.query('ROLLBACK');
        return res.status(500).json({ error: 'Task creation failed' });
      }
    

      // Check if dissertation exists
      /*const dissertation = pool.query('SELECT * FROM Dissertations WHERE studentId = ?', [studentId]);
      console.log(dissertation);  // Log the result for debugging

       Check if any results were returned
      if (dissertation.length > 0) {
        console.log('Entered in if');

        */const updateResult = pool.query('UPDATE Dissertations SET guideId = ?, startDate = ?, endDate = ?, status = ? WHERE studentId = ?',
          [guideId, startDate, endDate, "started", studentId]);

        if (updateResult.affectedRows === 0) {
          pool.query('ROLLBACK');
          return res.status(500).json({ error: 'Failed to update dissertation' });
        }
      /*} else {
        const insertResult = pool.query('INSERT INTO Dissertations (studentId, guideId, startDate, endDate, status) VALUES (?, ?, ?, ?, ?)',
          [studentId, guideId, startDate, endDate, "started"]);

        if (insertResult.affectedRows === 0) {
          pool.query('ROLLBACK');
          return res.status(500).json({ error: 'Failed to insert dissertation' });
        }
      }*/

      // Commit the transaction if all queries succeed
      pool.query('COMMIT');
      return res.status(200).json({ message: 'Dissertation updated or inserted successfully' });

    } else if (decision === 2) {
      // Reject the request
      pool.query('UPDATE Requests SET acceptance = 2 WHERE studentId = ? AND guideId = ?', [studentId, guideId]);

      // Commit the transaction
      pool.query('COMMIT');
      return res.json({ message: 'Request rejected' });

    } else {
      // Rollback transaction for invalid decision
      pool.query('ROLLBACK');
      return res.status(400).json({ error: 'Invalid decision' });
    }

  } catch (error) {
    // Rollback transaction in case of an error
    pool.query('ROLLBACK');
    console.error('Error updating request:', error);
    return res.status(500).json({ error: 'An error occurred while updating the request' });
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