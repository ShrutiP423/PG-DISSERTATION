const pool = require('../config/dbconnection')
const uniqid = require('uniqid');

exports.addEvent = (req, res) => {
    const { event, from, to, description, notify } = req.body;
    const { userId } = req.params;
    const eventId = 'e' + uniqid()

    const sql = 'INSERT INTO Events (eventId, userId, event, startDate, endDate, description, notify) VALUES (?,?,?,?,?,?,?)';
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
    const { userId, eventId } = req.params;
    const { event, from, to, description, notify, outcome } = req.body;

    let sql = 'UPDATE Events SET ';
    const params = [];

    let updateFields = [];

    if (event !== undefined) {
        updateFields.push('event = ?');
        params.push(event);
    }

    if (from !== undefined) {
        updateFields.push('startDate = ?');
        params.push(from);
    }

    if (to !== undefined) {
        updateFields.push('endDate = ?');
        params.push(to);
    }
    if (description !== undefined) {
        updateFields.push('description = ?');
        params.push(description);
    }
    if (notify !== undefined) {
        updateFields.push('notify = ?');
        params.push(notify);
    }
    if (outcome !== undefined) {
        updateFields.push('outcome = ?');
        params.push(outcome);
    }

    // Check if there are fields to update
    if (updateFields.length === 0) {
        res.status(400).send('No fields to update');
        return;
    }

    // Join the fields with commas and complete the SQL query
    sql += updateFields.join(', ') + ' WHERE eventId = ? AND userId = ?';
    params.push(eventId, userId);
    pool.query(sql, params, (err, result) => {
        if (err) {
            console.error('Error updating note:', err);
            res.status(500).send('Server error');
            return;
        }

        if (result.affectedRows === 0) {
            res.status(404).send('Event not found');
            return;
        }

        res.status(200).send('Update successful');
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
    const { eventId } = req.params;
    const status = 1

    const sql = 'UPDATE Events SET status = ? WHERE eventId = ?';
    pool.query(sql, [status, eventId], (err, result) => {
        if (err) {
            console.error('Error inserting data: ', err);
            res.status(500).send('Server error');
            return;
        }
        res.status(200).send('Event completed successfully!');
    });
}