const nodemailer = require('nodemailer');

// In-App Notification
function sendInAppNotification(io, userId, task) {
  io.to(userId).emit('deadlineReminder', {
    message: `Task "${task.name}" is due soon!`,
    deadline: task.deadline,
  });
}

// Email Notification
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'your-email@gmail.com',
    pass: 'your-password',
  },
});

function sendEmailNotification(email, task) {
  const mailOptions = {
    from: 'your-email@gmail.com',
    to: email,
    subject: `Reminder: Task "${task.name}" Deadline Approaching`,
    text: `Hi! Just a reminder that your task "${task.name}" is due on ${task.deadline}. Don't miss it!`,
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) console.log(error);
    else console.log(`Email sent: ${info.response}`);
  });
}

module.exports = { sendInAppNotification, sendEmailNotification };
