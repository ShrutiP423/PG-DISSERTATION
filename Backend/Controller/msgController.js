const pool = require('../config/dbconnection');
const uniqid = require('uniqid');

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
        const { receiverId } = req.params
        const count = []
        const sql = `SELECT 
    m.senderId,
    COUNT(CASE WHEN m.seen = 0 THEN 1 END) AS count, 
    (SELECT msg.message
     FROM Messages msg 
     WHERE msg.senderId = m.senderId 
     AND msg.receiverId = m.receiverId 
     ORDER BY msg.timestamp DESC 
     LIMIT 1) AS latestMessage,
    (SELECT msg.timestamp
     FROM Messages msg 
     WHERE msg.senderId = m.senderId 
     AND msg.receiverId = m.receiverId 
     ORDER BY msg.timestamp DESC 
     LIMIT 1) AS latestTimestamp
FROM Messages m
WHERE m.receiverId = ?
GROUP BY m.senderId;

        `
        pool.query(sql, [receiverId], (err, result) => {
            if (err) {
                console.log(err)
                res.status(500).send('Error')
            }
            result.map((message) => {
                count.push(message)
            })
            res.json(result)
        })
    } catch (error) {
        console.error('Error in getmsg:', error);
        res.status(500).send('Error');
    }
}

// exports.getUnseenMessage = async (req, res) => {
//     try {
//         const { receiverId } = req.params;
//         const detailsSql = `SELECT m.senderId, m.message, m.timestamp FROM Messages m WHERE m.receiverId = 's90ms5fx9390m043ay6a' AND m.timestamp IN (SELECT MAX(msg.timestamp) FROM Messages msg WHERE m.receiverId = msg.receiverId AND m.senderId = msg.senderId)`;

//         pool.query(detailsSql, [receiverId], (err, messageDetails) => {
//             if (err) {
//                 console.error(err);
//                 return res.status(500).send('Error fetching message details');
//             }

//             // Responding with both unseen message count and message details
//             res.json(messageDetails[0]);
//         });
//     } catch (error) {

//     }
// }