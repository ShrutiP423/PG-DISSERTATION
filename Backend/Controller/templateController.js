const pool = require('../config/dbconnection')
const uniqid = require('uniqid');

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
  };
  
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