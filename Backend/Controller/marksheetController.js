const pool = require('../config/dbconnection');

exports.getMarksheet = (req, res) => {
    try {
        const { studentId } = req.params;
        let tasks = [];
        let result = [];

        // First, get tasks for the given userId
        pool.query('SELECT * FROM Tasks WHERE userId=?', [studentId], (err, task) => {
            if (err) {
                return res.status(500).send('Server error. Error getting tasks.');
            }

            tasks = task;

            // Check if all tasks are approved or delayed approval
            const allApproved = tasks.every(taskData => {
                const taskStatus = taskData.status.toLowerCase();
                return taskStatus === 'approved' || taskStatus === 'delayed approval';
            });

            if (!allApproved) {
                return res.status(400).json({ message: 'Not all tasks are approved or delayed approval.' });
            }

            const astatus = 'Completed'
            pool.query('UPDATE Dissertations SET status=? WHERE studentId=?', [astatus, studentId], (err, result) => {
                if (err) {
                    res.status(500).send('Could not update dissertation status')
                }
            })

            // pool.query('SELECT guideId from Dissertations where studentId=?', [studentId], (err, result) => {
            //     if (err) {
            //         res.status(500).send('Could not get guide.')
            //     }
            //     const guideId = result
            //     console.log(guideId)
            //     pool.query('UPDATE Guide SET availability = availability + 1 WHERE userId = ?', [guideId], (err, result) => {
            //         if (err) {
            //             res.status(500).send('Could not update guide.')
            //         }
            //     });

            // })
            // Proceed if all tasks are approved/delayed approval
            let completedQueries = 0;

            tasks.forEach(taskData => {
                const submissionId = taskData.submissionId;

                // Fetch submission for each task
                pool.query('SELECT taskId, credits FROM Submissions WHERE submissionId=?', [submissionId], (err, submission) => {
                    if (err) {
                        return res.status(500).send('Server error fetching submissions.');
                    }

                    if (submission && submission.length > 0) {
                        result.push({
                            "taskName": taskData.taskName,
                            "maxCredits": taskData.maxCredits,
                            "credits": submission[0].credits
                        });
                    }

                    // Track completed queries
                    completedQueries++;
                    if (completedQueries === tasks.length) {
                        // Send response when all queries are done
                        res.json(result);
                    }
                });
            });

        });
    } catch (error) {
        console.log(error);
        res.status(500).send('Server error.');
    }
};


exports.publish = async (req, res) => {
    const { studentId } = req.params
    try {
        const task = 'SELECT * FROM Tasks WHERE userId = ? AND taskName = "Final Submission" AND (status = "Approved" OR status = "Delayed Approval")'
        pool.query(task, [studentId], (err, result) => {
            if (err) {
                res.status(404).json({ message: 'Error occurred.', error: err })
            }
            if (result.length > 0) {
                res.status(200).json({ publish: 1 })
            }
            else {
                res.status(200).json({ publish: 0 })
            }
        })
    } catch (error) {
        console.log(error);
        res.status(500).send('Server error.');
    }
}

exports.getFinalFile = async (req, res) => {
    const { studentId } = req.params
    try {
        sql = 'SELECT * FROM Submissions s INNER JOIN Tasks t ON s.submissionId = t.submissionId WHERE t.userId=? AND t.taskName = "Final Submission"'
        pool.query(sql, [studentId], (err, result) => {
            if (err) {
                res.status(404).json({ message: 'Error occured' })
            }
            res.status(200).json(result)
        })
    } catch (error) {
        console.log(error);
        res.status(500).send('Server error.');
    }
}