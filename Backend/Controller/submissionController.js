const pool = require('../config/dbconnection');
const uniqid = require('uniqid');

exports.addSubmission = async (req, res) => {
    const { title, description, filename, fileURL } = req.body;
    const { userId, taskId } = req.params;
    const submissionId = 'sub' + uniqid();
    const dateOfSub = new Date()
    // Insert the submission
    const insertSubmissionSql = 'INSERT INTO Submissions (submissionId, taskId, userId, title, summary, date, filename, fileURL) VALUES (?,?,?,?,?,?,?,?)';
    pool.query(insertSubmissionSql, [submissionId, taskId, userId, title, description, dateOfSub, filename, fileURL], (err, result) => {
        if (err) {
            console.error('Error inserting submission: ', err);
            res.status(500).send('Server error');
            return;
        }

        // After successful submission, update the task
        const updateTaskSql = 'UPDATE Tasks SET submissionId = ? WHERE taskId = ?';
        pool.query(updateTaskSql, [submissionId, taskId], (err, result) => {
            if (err) {
                console.error('Error updating task: ', err);
                res.status(500).send('Server error');
                return;
            }

            // Send the response after both operations are successful
            res.status(200).send('Submission added and task updated successfully!');
        });
    });

}

exports.finalSubmission = async (req, res) => {
    const {userId} = req.params
    let tasks = [];
    pool.query('SELECT * FROM Tasks WHERE userId=? and taskName != "Final Submission"', [userId], (err, task) => {
        if (err) {
            return res.status(500).send('Server error. Error getting tasks.');
        }
        tasks = task;
        console.log(tasks)

        // Check if all tasks are approved or delayed approval
        const allApproved = tasks.every(taskData => {
            const taskStatus = taskData.status.toLowerCase();
            return taskStatus === 'approved' || taskStatus === 'delayed approval';
        });

        if (!allApproved) {
            return res.status(200).json({ allowed: '0' });
        }
        else{
            return res.status(200).json({allowed: '1'})
        }

    })
}

exports.editSubmission = async (req, res) => {
    const { submissionId } = req.params;
    const { title, description, filename } = req.body;
    const dateOfSub = new Date()

    let sql = 'UPDATE Submissions SET ';
    const params = [];

    let updateFields = [];

    if (title !== undefined) {
        updateFields.push('title = ?');
        params.push(title);
    }

    if (description !== undefined) {
        updateFields.push('summary = ?');
        params.push(description);
    }

    updateFields.push('date = ?')
    params.push(dateOfSub)

    if (filename !== undefined) {
        updateFields.push('filename = ?');
        params.push(filename);
    }


    // Check if there are fields to update
    if (updateFields.length === 0) {
        res.status(400).send('No fields to update');
        return;
    }

    // Join the fields with commas and complete the SQL query
    sql += updateFields.join(', ') + ' WHERE submissionId = ?';
    params.push(submissionId);
    console.log(sql)
    pool.query(sql, params, (err, result) => {
        if (err) {
            console.error('Error updating note:', err);
            res.status(500).send('Server error');
            return;
        }

        if (result.affectedRows === 0) {
            res.status(404).send('Submission not found');
            return;
        }

        res.status(200).send('Update successful');
    });
}

exports.getSubmissions = async (req, res) => {
    try {
        const { userId } = req.params;
        const sql = 'SELECT * FROM Submissions where userId=?';
        pool.query(sql, [userId], (err, result) => {
            if (err) {
                console.log('Error getting student by id', err);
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

exports.getSubmissionById = async (req, res) => {
    try {
        const { submissionId } = req.params;
        const sql = 'SELECT * FROM Submissions where submissionId=?';
        pool.query(sql, [submissionId], (err, result) => {
            if (err) {
                console.log('Error getting student by id', err);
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
exports.getSubmissionByTask = async (req, res) => {
    try {
        const { taskId } = req.params;
        const sql = 'SELECT * FROM Submissions where taskId=?';
        pool.query(sql, [taskId], (err, result) => {
            if (err) {
                console.log('Error getting student by id', err);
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

exports.addFeedback = async (req, res) => {
    try {
        const { feedback } = req.body;
        const { submissionId } = req.params;
        const updateTaskSql = 'UPDATE Submissions SET feedback = ? WHERE submissionId = ?';
        pool.query(updateTaskSql, [feedback, submissionId], (err, result) => {
            if (err) {
                console.error('Error updating task: ', err);
                res.status(500).send('Server error');
                return;
            }
            res.json(result);
        })
    }
    catch (error) {
        console.error('Error ', error);
        res.status(500).send('Error');
    }
}

exports.addCredits = async (req, res) => {
    try {
        const { status, credits } = req.body;
        const { submissionId } = req.params;

        const updateTaskSql = 'UPDATE Submissions SET status = ?, credits = ? WHERE submissionId = ?';
        pool.query(updateTaskSql, [status, credits, submissionId], (err, result) => {
            if (err) {
                res.status(500).send('Server error')
            }


            pool.query('SELECT date, taskId FROM Submissions WHERE submissionId = ?', [submissionId], (err, task) => {
                if (err) {
                    res.status(500).send('Server error')
                }
                const taskId = task[0].taskId
                const subDate = task[0].date
                pool.query('SELECT endDate FROM Tasks WHERE taskId=?', [taskId], (err, date) => {
                    if (err) {
                        res.status(500).send('Server error')
                    }
                    const endDate = date[0].endDate
                    if (subDate > endDate) {
                        approveStatus = 'Delayed Approval'
                        pool.query('UPDATE Tasks SET status = ? WHERE taskId =?', [approveStatus, taskId], (err, result) => {
                            if (err) {
                                res.status(500).send('Server error')
                            }
                            res.send(result)
                        })
                    }
                    else {
                        approveStatus = 'Approved'
                        pool.query('UPDATE Tasks SET status = ? WHERE taskId =?', [approveStatus, taskId], (err, result) => {
                            if (err) {
                                res.status(500).send('Server error')
                            }
                            res.send(result)
                        })
                    }
                })


            })
        })

    }
    catch (error) {
        console.error('Error ', error);
        res.status(500).send('Error');
    }
}

exports.updateOnFinalSubmission = async (req, res) => {
  const { submissionId } = req.params;

  try {
    // Start a transaction
    pool.query('START TRANSACTION');

    // Retrieve the userId from Submissions table using submissionId
    const submissionResult = pool.query('SELECT userId FROM Submissions WHERE submissionId = ?', [submissionId]);
    if (submissionResult.length === 0) {
      // Rollback transaction if submission not found
      pool.query('ROLLBACK');
      return res.status(404).json({ error: 'Submission not found' });
    }
    const userId = submissionResult[0].userId;

    // Update the Dissertation table with endDate and status
    const currentDate = new Date();
    const dissertationResult = pool.query(
        'UPDATE Dissertation SET endDate = ?, status = ? WHERE studentId = ?',
        [currentDate, 'Completed', userId]
    );

    if (dissertationResult.affectedRows === 0) {
      // Rollback transaction if dissertation update fails
      pool.query('ROLLBACK');
      return res.status(500).json({ error: 'Failed to update dissertation' });
    }

    // Retrieve the guideId from Dissertation table
    const guideResult = pool.query('SELECT guideId FROM Dissertation WHERE studentId = ?', [userId]);
    if (guideResult.length === 0) {
      // Rollback transaction if guideId not found
      pool.query('ROLLBACK');
      return res.status(404).json({ error: 'Guide not found in dissertation' });
    }
    const guideId = guideResult[0].guideId;

    // Update the Guide table's guided and availability fields
    const guideUpdateResult = pool.query(
        'UPDATE Guide SET guided = guided + 1, availability = availability + 1 WHERE guideId = ?',
        [guideId]
    );

    if (guideUpdateResult.affectedRows === 0) {
      // Rollback transaction if guide update fails
      pool.query('ROLLBACK');
      return res.status(500).json({ error: 'Failed to update guide' });
    }

    // Commit the transaction
    pool.query('COMMIT');
    return res.status(200).json({ message: 'Submission and related records updated successfully' });

  } catch (error) {
    // Rollback transaction in case of an error
    pool.query('ROLLBACK');
    console.error('Error updating final submission:', error);
    return res.status(500).json({ error: 'An error occurred while updating final submission' });
  }
};
