const pool = require('../config/dbconnection')


exports.schedule = (req, res) => {
    const { userId } = req.params;

    const sql1 = 'SELECT * FROM Notes WHERE userId = ?';
    const sql2 = 'SELECT * FROM Events WHERE userId = ?';

    pool.query(sql1, [userId], (err, notesResult) => {
        if (err) {
            console.error('Error retrieving data from Notes:', err);
            res.status(500).send('Server error');
            return;
        }

        pool.query(sql2, [userId], (err, eventsResult) => {
            if (err) {
                console.error('Error retrieving data from Events:', err);
                res.status(500).send('Server error');
                return;
            }

            // console.log('Notes:', notesResult);
            // console.log('Events:', eventsResult);

            res.status(200).json({
                notes: notesResult,
                events: eventsResult
            });
        });
    });


}

exports.scheduleForDate = (req, res) => {
    const { userId, date } = req.params;

    const sql1 = `SELECT *, DATE_FORMAT(date, '%Y-%m-%d') as date
    FROM Notes 
    WHERE userId = ? AND DATE_FORMAT(date, '%Y-%m-%d') = ?`;

    const sql2 = 'SELECT * FROM Events WHERE userId = ? AND ? BETWEEN DATE(startDate) AND DATE(endDate)';

    pool.query(sql1, [userId, date], (err, notesResult) => {
        if (err) {
            console.error('Error retrieving data from Notes:', err);
            res.status(500).send('Server error');
            return;
        }

        pool.query(sql2, [userId, date], (err, eventsResult) => {
            if (err) {
                console.error('Error retrieving data from Events:', err);
                res.status(500).send('Server error');
                return;
            }

            // console.log('Notes:', notesResult);
            // console.log('Events:', eventsResult);

            res.status(200).json({
                notes: notesResult,
                events: eventsResult
            });
        });
    });



}

exports.scheduleByDate = async (req, res) => {
    const { userId } = req.params;

    const sqlNotes = 'SELECT DISTINCT DATE_FORMAT(date, "%Y-%m-%d") AS date FROM Notes WHERE userId = ?';
    const sqlEvents = 'SELECT DISTINCT DATE_FORMAT(startDate, "%Y-%m-%d") AS startDate, DATE_FORMAT(endDate, "%Y-%m-%d") AS endDate FROM Events WHERE userId = ?';

    let noteDatesRaw;
    let eventDatesRaw;

    // Fetch dates from Notes
    pool.query(sqlNotes, [userId], (err, result) => {
        if (err) {
            console.error('Error fetching note dates: ', err);
            res.status(500).send('Server error');
            return;
        }
        noteDatesRaw = result;

        // Fetch start and end dates from Events
        pool.query(sqlEvents, [userId], (err, result) => {
            if (err) {
                console.error('Error fetching event dates: ', err);
                res.status(500).send('Server error');
                return;
            }
            eventDatesRaw = result;

            // Ensure noteDatesRaw and eventDatesRaw are arrays
            const noteDates = Array.isArray(noteDatesRaw) ? noteDatesRaw : [noteDatesRaw];
            const eventDates = Array.isArray(eventDatesRaw) ? eventDatesRaw : [eventDatesRaw];

            // Combine the dates from Notes
            let allDates = noteDates.map(row => row.date);

            // Generate dates between startDate and endDate for each event
            eventDates.forEach(({ startDate, endDate }) => {
                let currentDate = new Date(startDate);
                const end = new Date(endDate);

                while (currentDate <= end) {
                    allDates.push(new Date(currentDate).toISOString().split('T')[0]); // Convert to YYYY-MM-DD format
                    currentDate.setDate(currentDate.getDate() + 1); // Move to the next day
                }
            });

            // Remove duplicates
            allDates = [...new Set(allDates)];

            // Sort dates
            allDates.sort();

            res.status(200).json(allDates);
        });
    });


}

