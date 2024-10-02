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