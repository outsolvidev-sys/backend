const { Resend } = require("resend");
require("dotenv").config();

const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * Email type to sender address mapping
 * Uses specific email addresses for different types of communications
 */
const EMAIL_TYPES = {
  ONBOARDING: "onboarding@outsolvi.com",      // Signup, email verification
  INVITATION: "invitation@outsolvi.com",       // Team member invites
  PASSWORD_RESET: "passwordreset@outsolvi.com", // Forgot password, password reset
  NOTIFICATION: "notification@outsolvi.com",   // Reports, exports, general notifications
};

/**
 * Send email via Resend
 * @param {string} to - Recipient email address
 * @param {string} subject - Email subject
 * @param {string} html - Email HTML content
 * @param {string} emailType - Type of email (optional, defaults to NOTIFICATION)
 *                             Options: 'onboarding', 'invitation', 'passwordReset', 'notification'
 */
const sendEmail = async (to, subject, html, emailType = "notification") => {
  try {
    // Determine sender email based on email type
    let fromEmail;
    switch (emailType.toLowerCase()) {
      case "onboarding":
        fromEmail = EMAIL_TYPES.ONBOARDING;
        break;
      case "invitation":
        fromEmail = EMAIL_TYPES.INVITATION;
        break;
      case "passwordreset":
      case "password_reset":
        fromEmail = EMAIL_TYPES.PASSWORD_RESET;
        break;
      case "notification":
      default:
        fromEmail = EMAIL_TYPES.NOTIFICATION;
        break;
    }

    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [to],
      subject: subject,
      html: html,
    });

    if (error) {
      console.error("Resend Error:", error);
      throw error;
    }

    console.log(`Email sent successfully from ${fromEmail} to ${to}`);
    return data;
  } catch (error) {
    console.error("Email sending failed:", error);
    throw error;
  }
};

module.exports = sendEmail;
