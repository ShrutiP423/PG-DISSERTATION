const pool = require('../config/dbconnection');
const uniqid = require('uniqid');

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
  