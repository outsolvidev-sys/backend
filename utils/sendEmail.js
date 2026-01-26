const { Resend } = require("resend");

let resend;

const getResendClient = () => {
  if (!resend) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error("RESEND_API_KEY environment variable is not set");
    }
    resend = new Resend(apiKey);
  }
  return resend;
};

const sendEmail = async (to, subject, html) => {
  console.log(`Attempting to send email via Resend to: ${to}`);
  console.log(`Using Resend from: ${process.env.RESEND_FROM_EMAIL}`);

  try {
    const client = getResendClient();

    const result = await client.emails.send({
      from: process.env.RESEND_FROM_EMAIL,
      to: to,
      subject: subject,
      html: html,
    });

    console.log(`Email sent successfully via Resend: ${result.id}`);
    return { success: true, messageId: result.id };
  } catch (error) {
    console.error("Error sending email via Resend:", error);
    console.error("Resend configuration:", {
      from: process.env.RESEND_FROM_EMAIL,
      to: to,
      apiKeyDefined: !!process.env.RESEND_API_KEY,
      apiKeyLength: process.env.RESEND_API_KEY ? process.env.RESEND_API_KEY.length : 0,
    });
    throw error;
  }
};

module.exports = sendEmail;
