const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    service: 'Gmail',
    host: 'smtp.gmail.com',
    secure: false,
    port: 587,
    auth: {
        user: 'dissertationhub2024@gmail.com',
        pass: '@Dissertationhub_2024',
    },
});

const sendVerificationEmail = (to, token) => {
    const url = `${process.env.FRONTEND_URL}/verify?token=${token}`;
    const mailOptions = {
        from: 'dissertationhub2024@gmail.com',
        to: to,
        subject: 'Verify Your Email',
        html: `<h1>Email Verification</h1>
               <p>Click the link below to verify your email:</p>
               <a href="${url}">Verify Email</a>`,
    };

    return transporter.sendMail(mailOptions);
};

module.exports = { sendVerificationEmail };
