const pool = require('../config/dbconnection');
const uniqid = require('uniqid');
const io = require("../index");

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
            console.log('sent success')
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

exports.changeSeen = async (req, res) => {
    try {
        const { senderId, receiverId } = req.params;

        // Step 1: Update the unseen messages between this sender and receiver to mark them as "seen"
        const updateSeenSql = 'UPDATE Messages SET seen = 1 WHERE senderId = ? AND receiverId = ? AND seen = 0';
        pool.query(updateSeenSql, [senderId, receiverId], (err, result) => {
            if (err) {
                console.error('Error updating seen status:', err);
                return res.status(500).send('Error updating seen status');
            }

            // console.log('Seen status updated successfully!');
            return res.status(200).send('Messages marked as seen');
        });

    } catch (error) {
        console.error('Error in changeSeen:', error);
        return res.status(500).send('Server error');
    }
};

exports.getUnseenMessageCount = async (req, res) => {
    try {
        const { receiverId } = req.params;  // current user id
        const unseenSql = `
            SELECT 
                senderId,
                COUNT(CASE WHEN seen = 0 THEN 1 END) AS count
            FROM Messages 
            WHERE receiverId = ?
            GROUP BY senderId
        `;

        // Fetch unseen message counts
        pool.query(unseenSql, [receiverId], (err, unseenResults) => {
            if (err) {
                console.error(err);
                return res.status(500).send('Error');
            }

            res.json(unseenResults)
        });
    } catch (error) {
        console.error('Error in getUnseenMessageCount:', error);
        res.status(500).send('Error');
    }
};

exports.getUnseenMessage = async (req, res) => {
    try {
        const { receiverId } = req.params;
        const latestMessageSql = `
       SELECT 
    CASE 
        WHEN m.senderId = ? THEN m.receiverId
        ELSE m.senderId
    END AS contactId,
    m.senderId,
    m.message,
    m.timestamp,
    m.seen
FROM Messages m
WHERE 
    (m.senderId = ? OR m.receiverId = ?)  -- Messages involving user A
    AND m.timestamp IN (
        SELECT MAX(m2.timestamp)
        FROM Messages m2
        WHERE 
            (m2.senderId = m.senderId OR m2.receiverId = m.senderId)  -- Check for messages to/from each contact
            AND (m2.senderId = ? OR m2.receiverId = ?)  -- Messages involving user A
        GROUP BY CASE 
            WHEN m2.senderId = ? THEN m2.receiverId
            ELSE m2.senderId
        END
    )
ORDER BY contactId;  -- Order results by contact

    `;
        // Fetch latest messages for each conversation
        pool.query(latestMessageSql, [receiverId, receiverId, receiverId, receiverId, receiverId, receiverId], (err, latestResults) => {
            if (err) {
                console.error(err);
                return res.status(500).send('Error');
            }

            res.json(latestResults);
        });
    } catch (error) {

    }
}