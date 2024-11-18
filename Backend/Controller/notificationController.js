const pool = require('../config/dbconnection');
const uniqid = require('uniqid');
const io = require("../index");

exports.addNotification = async (req, res) => {
    const {userId} = req.params
    const { msg, type, link, receiver } = req.body;
    const id = 'noti' + uniqid()
  
    const query = `INSERT INTO Notifications (id, userId,receiver, message, type, link) VALUES (?,?, ?, ?, ?, ?)`;
    pool.query(query, [id, userId,receiver, msg, type, link], (err, result) => {
      if (err) return res.status(500).send(err);
  
      res.status(201).send({ id: result.insertId, receiver, msg, type, link });
    });
  }
  
  // Fetch notifications for a user
  exports.getNotification= async (req, res) => {
    const { userId } = req.params;
  
    const query = `SELECT id, userId, message as msg, is_read, created_at, link, type FROM Notifications WHERE receiver = ? and is_read = 0 ORDER BY created_at DESC`;
    pool.query(query, [userId], (err, results) => {
      if (err) return res.status(500).send(err);
      res.status(200).json(results);
    });
  }
  
  // Mark notification as read
  exports.updateNotification = async (req, res) => {
    const { id } = req.params;
  
    const query = `UPDATE Notifications SET is_read = TRUE WHERE id = ?`;
    pool.query(query, [id], (err, result) => {
      if (err) return res.status(500).send(err);
      res.status(200).send({ message: 'Notification marked as read' });
    });
  }