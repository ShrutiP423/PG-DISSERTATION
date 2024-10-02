const pool = require('../config/dbconnection');
const uniqid = require('uniqid');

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
  