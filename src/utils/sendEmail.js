const { Resend } = require("resend");
const config = require("../config/config");

const resend = new Resend(config.RESEND_API_KEY);

const sendEmail = async ({ to, subject, html }) => {
  try {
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
    console.error("Email Error:", error);

    throw new Error("Failed to send email.");
  }
};

module.exports = sendEmail;