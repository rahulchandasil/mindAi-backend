const { Resend } = require("resend");
const config = require("../config/config");

let resendClient = null;

const getResendClient = () => {
  if (!config.RESEND_API_KEY) {
    throw new Error("Email service is not configured (missing RESEND_API_KEY).");
  }
  if (!resendClient) {
    resendClient = new Resend(config.RESEND_API_KEY);
  }
  return resendClient;
};

const sendEmail = async ({ to, subject, html }) => {
  try {
    const resend = getResendClient();
    const { data, error } = await resend.emails.send({
      from: config.EMAIL_FROM,
      to,
      subject,
      html,
    });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  } catch (error) {
    console.error("Email Error:", error.message || error);
    throw new Error("Failed to send email.");
  }
};

module.exports = sendEmail;
