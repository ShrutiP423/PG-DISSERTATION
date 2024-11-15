const cron = require('node-cron');
const { sendInAppNotification, sendEmailNotification } = require('./notificationService');
const Task = require('../models/task');


function startScheduler(io) {
  cron.schedule('0 0 * * *', async () => {
    const upcomingTasks = await Task.find({
      deadline: { $lte: new Date(Date.now() + 24 * 60 * 60 * 1000) },
      notified: false,
    });

    upcomingTasks.forEach(task => {
      sendInAppNotification(io, task.userId, task); // Pass 'io' and task details
      sendEmailNotification(task.userEmail, task);
      task.notified = true;
      task.save();
    });
  });
}

module.exports = { startScheduler };
