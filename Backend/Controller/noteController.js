const pool = require('../config/dbconnection')
const uniqid = require('uniqid');

exports.addNote = (req, res) => {
    const { note, date } = req.body;
    const { userId } = req.params;
    const noteId = 'n' + uniqid()
    const sql = 'INSERT INTO Notes (noteId, userId, date, note) VALUES (?,?,?,?)';
    pool.query(sql, [noteId, userId, date, note], (err, result) => {
        if (err) {
            console.error('Error inserting data: ', err);
            res.status(500).send('Server error');
            return;
        }
        res.status(200).send('Note added successfully!');
    });
}

exports.updateNote = (req, res) => {
    const { userId, noteId } = req.params;
    const { note } = req.body;

    const sql = 'UPDATE Notes SET note = ? WHERE userId = ? AND noteId = ?';

    pool.query(sql, [note, userId, noteId], (err, result) => {
        if (err) {
            console.error('Error updating note:', err);
            res.status(500).send('Server error');
            return;
        }

        if (result.affectedRows === 0) {
            res.status(404).send('Note not found');
            return;
        }

        res.status(200).send('Note updated successfully');
    });
}

exports.deleteNote = (req, res) => {
    const { userId, noteId } = req.params;

    const sql = 'DELETE FROM Notes WHERE userId = ? AND noteId = ?';

    pool.query(sql, [userId, noteId], (err, result) => {
        if (err) {
            console.error('Error deleting note:', err);
            res.status(500).send('Server error');
            return;
        }

        if (result.affectedRows === 0) {
            res.status(404).send('Note not found');
            return;
        }

        res.status(200).send('Note deleted successfully');
    });
};

exports.checkNote = (req, res) => {
    const { noteId } = req.params;
    const status = 1

    const sql = 'UPDATE Notes SET status = ? WHERE noteId = ?';
    pool.query(sql, [status, noteId], (err, result) => {
        if (err) {
            console.error('Error inserting data: ', err);
            res.status(500).send('Server error');
            return;
        }
        res.status(200).send('Note completed successfully!');
    });
}
