const pool = require('../config/dbconnection');
const uniqid = require('uniqid');
const io = require("../index");

exports.addTask = (req, res) => {
  const { taskName, description, startDate, endDate, priority, status, maxCredits, guideId } = req.body;
  const { userId } = req.params;
  const taskId = 't' + uniqid()
  try {
    const sql = 'INSERT INTO Tasks ( taskId,userId,guideId, taskName,	description,	startDate,	endDate,	priority,	status,	maxCredits) VALUES (?,?,?,?,?,?,?,?,?,?)';
    pool.query(sql, [taskId, userId, guideId, taskName, description, startDate, endDate, priority, status, maxCredits], (err, result) => {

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
exports.getAllTaskByUserId = (req, res) => {
  try {
    const { userId } = req.params;
    const sql = 'SELECT * FROM Tasks where userId=?';
    pool.query(sql, [userId], (err, result) => {
      if (err) {
        console.log('Error getting Task by studentid', err);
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
exports.getTaskById = (req, res) => {
  try {
    const { userId, taskId } = req.params;
    const sql = 'SELECT * FROM Tasks where taskId=?';
    pool.query(sql, [taskId], (err, result) => {
      if (err) {
        console.log('Error getting Task by taskId', err);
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
exports.editTask = async (req, res) => {
  const { taskName, description, startDate, endDate, priority, maxCredits } = req.body;
  const { status } = 'Pending';
  try {
    const sql = 'UPDATE Tasks SET taskName=?,	description=?,	startDate=?,	endDate=?,	priority=?,	status=?,	maxCredits=? WHERE taskId=?';
    pool.query(sql, [taskName, description, startDate, endDate, priority, status, maxCredits, req.params.taskId], (err, result) => {

      if (err) {
        console.error('Error updating Task data: ', err);
        res.status(500).send('Server error');
        return;
      }
      res.status(200).send('Task Updated successfully!');
    });
  } catch (error) {
    console.log("Error! ", error)
    res.status(500).send('Error!')
  }
};

exports.deleteTask = async (req, res) => {
  const { taskId } = req.params;

  try {
    // Check if the task exists for the given student

    const task = pool.query('SELECT * FROM Tasks WHERE  taskId = ?', [taskId]);
    console.log(task)
    if (task.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Delete the task
    pool.query('DELETE FROM Tasks WHERE  taskId = ?', [taskId], (err, result) => {
      if (err) {
        console.error('Error updating task: ', err);
        res.status(500).send('Server error');
        return;
      }

      // Send the response after both operations are successful
      res.status(200).send('Submission added and task updated successfully!');
    });

  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ error: 'Server error, unable to delete task' });
  }
};

exports.deadline = async (req, res)=>{
  try {
    const { userId } = req.params;

    // Fetch tasks with deadlines within the next 24 hours
    const query = `
        SELECT 
            taskId, 
            taskName, 
            endDate 
        FROM 
            Tasks 
        WHERE 
            userId = ? 
            AND TIMESTAMPDIFF(HOUR, NOW(), endDate) <= 24 
            AND TIMESTAMPDIFF(HOUR, NOW(), endDate) > 0
            AND status = 'Approved';
    `;

    pool.query(query, [userId], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Database query failed' });
        }
        const deadlines = results.map((task) => ({
          userId: userId,
          receiver: userId,
          type: 'deadline',
          msg: `Deadline! 24 hours left for ${task.taskName} submission.`,
          link: `/${userId}/studentdashboard/submit-for/${task.taskId}/add-work`,
      }));


        res.json(deadlines); // Send task deadlines as the response
    });
  } catch (error) {
    
  }
}