const nodemailer = require("nodemailer");

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
};

/**
 * Send Email
 */
const sendEmail = async ({ to, subject, html }) => {
  try {
    const transporter = createTransporter();

    console.log("==================================");
    console.log("Checking SMTP connection...");
    console.log("SMTP_HOST :", process.env.SMTP_HOST);
    console.log("SMTP_PORT :", process.env.SMTP_PORT);
    console.log("SMTP_USER :", process.env.SMTP_USER);
    console.log("EMAIL_FROM:", process.env.EMAIL_FROM);
    console.log("==================================");

    // Verify SMTP connection
    await transporter.verify();
    console.log("✅ SMTP Connected Successfully");

    // Send Email
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.SMTP_USER,
      to,
      subject,
      html,
    });

    console.log("✅ Email Sent Successfully");
    console.log("Message ID:", info.messageId);

    return info;
  } catch (error) {
    console.error("========== SMTP ERROR ==========");
    console.error(error);
    console.error("================================");
    throw error;
  }
};

/**
 * Verification Email
 */
const sendVerificationEmail = async (user, token) => {
  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${encodeURIComponent(
    token
  )}`;

  await sendEmail({
    to: user.email,
    subject: "Verify your email - URL Shortener",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;">
        <h2>Welcome ${user.name}!</h2>

        <p>Thank you for registering.</p>

        <p>Please verify your email by clicking the button below.</p>

        <a href="${verifyUrl}"
           style="
              display:inline-block;
              padding:12px 24px;
              background:#4f46e5;
              color:white;
              text-decoration:none;
              border-radius:6px;">
           Verify Email
        </a>

        <br><br>

        <p>If the button doesn't work, copy this link:</p>

        <p>${verifyUrl}</p>

        <p>This verification link expires in 24 hours.</p>
      </div>
    `,
  });
};

/**
 * Reset Password Email
 */
const sendResetPasswordEmail = async (user, token) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${encodeURIComponent(
    token
  )}`;

  await sendEmail({
    to: user.email,
    subject: "Reset Password - URL Shortener",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;">
        <h2>Password Reset</h2>

        <p>Hello ${user.name},</p>

        <p>You requested to reset your password.</p>

        <a href="${resetUrl}"
           style="
              display:inline-block;
              padding:12px 24px;
              background:#ef4444;
              color:white;
              text-decoration:none;
              border-radius:6px;">
           Reset Password
        </a>

        <br><br>

        <p>If the button doesn't work, copy this link:</p>

        <p>${resetUrl}</p>

        <p>This link expires in 1 hour.</p>

        <p>If you didn't request this, you can safely ignore this email.</p>
      </div>
    `,
  });
};

module.exports = {
  sendEmail,
  sendVerificationEmail,
  sendResetPasswordEmail,
};