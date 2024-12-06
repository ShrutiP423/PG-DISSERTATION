const pool = require('../config/dbconnection');

exports.getProgress = async (req, res) => {
    try {
      const { userId } = req.params;
      const sql = `
  SELECT 
      ROUND((COALESCE(SUM(CASE WHEN s.status = 'Approved' THEN s.credits END), 0) / SUM(t.maxCredits)) * 100,2) AS crProgressPercentage,
      ROUND((COALESCE(COUNT(CASE WHEN t.status = 'Approved' THEN 1 WHEN t.status = 'Delayed Approval' THEN 1 END), 0) / COUNT(*)) * 100,2) AS completionPercent,
      ROUND((
          (COALESCE(SUM(s.credits), 0) / SUM(t.maxCredits)) * 100 + 
          (COUNT(CASE WHEN s.status = 'approved' THEN 1 END) / COUNT(t.taskId)) * 100
      ) / 2,2) AS overallProgressPercentage
  FROM 
      Tasks t 
  LEFT JOIN 
      Submissions s ON t.taskId = s.taskId AND s.userId = ?
  WHERE 
      s.userId = ? OR s.userId IS NULL;
  `;
  
      pool.query(sql, [userId, userId], (err, result) => {
        if (err) {
          console.log('Error getting progress', err);
          res.status(500).send('Server error');
          return;
        }
        res.json(result);
      });
    } catch (error) {
      console.error('Error in getting Progress', error);
      res.status(500).send('Error');
    }
  }


  exports.getProgressReport = async (req, res) => {
    try {
      const { userId } = req.params;
  
      // SQL to get all tasks for the given userId
      const sqlTasks = 'SELECT * FROM Tasks WHERE userId = ?';

      pool.query(sqlTasks, [userId], (err, tasksResult) => {
        if (err) {
          console.error('Error fetching tasks:', err);
          return res.status(500).send({ message: 'Server error' });
        }
  
        if (tasksResult.length === 0) {
          console.log('No tasks found for user:', userId);
          return res.status(404).json({ error: 'No tasks found for this user' });
        }
        console.log(tasksResult)
  
        // To store tasks with credits
        const tasksWithCredits = [];
        let processedCount = 0;
  
        tasksResult.forEach((task) => {
          if (!task.submissionId) {
            // If no submissionId, add task with 0 credits
            tasksWithCredits.push({ ...task, revCredits: 0 });
            processedCount++;
            console.log(`Task without submissionId processed: ${JSON.stringify(task)}`);
            if (processedCount === tasksResult.length) {
              console.log('All tasks processed:', tasksWithCredits);
              res.status(200).json({ tasks: tasksWithCredits });
            }
          } else {
            const sqlCredits = 'SELECT credits FROM Submissions WHERE submissionId = ?';
            console.log(task.submissionId)
            pool.query(sqlCredits, [task.submissionId], (err, creditsResult) => {
              if (err) {
                console.error('Error fetching credits:', err);
                tasksWithCredits.push({ ...task, revCredits: 0 });
              } else if (creditsResult.length === 0) {
                console.log(`No credits found for submissionId: ${task.submissionId}`);
                tasksWithCredits.push({ ...task, revCredits: 0 });
              } else {
                tasksWithCredits.push({ ...task, revCredits: creditsResult[0].credits });
                console.log(`Task with submissionId processed: ${JSON.stringify(task)}`);
              }
              processedCount++;
              if (processedCount === tasksResult.length) {
                console.log('All tasks processed:', tasksWithCredits);
                res.status(200).json({ tasks: tasksWithCredits });
              }
            });
          }
        });
      });
    } catch (error) {
      console.error('Error in getting progress report:', error);
      res.status(500).send({ message: 'Unexpected error' });
    }
  };
  
  
  
  