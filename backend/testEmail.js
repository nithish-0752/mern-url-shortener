require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

transporter.sendMail({
  from: process.env.EMAIL_FROM,
  to: process.env.SMTP_USER, // sends to yourself for testing
  subject: 'Test Email',
  text: 'If you see this, SMTP works!',
}, (err, info) => {
  if (err) {
    console.log('ERROR:', err.message);
  } else {
    console.log('SUCCESS:', info.response);
  }
});