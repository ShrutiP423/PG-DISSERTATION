const pool = require('../config/dbconnection');
const uniqid = require('uniqid');

exports.addTools = async (req, res) => {
    const {adminId, toolName, description, quantity, location } = req.body;
    const toolId = 'tool' + uniqid();
  
    try {
      const sql = 'INSERT INTO Tools (toolId ,adminId, toolName,	description,	quantity,		location) VALUES (?,?,?,?,?,?)';
      pool.query(sql, [toolId,adminId, toolName, description, quantity, location,], (err, result) => {
  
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