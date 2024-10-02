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