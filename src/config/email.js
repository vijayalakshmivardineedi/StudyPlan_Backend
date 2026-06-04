const nodemailer = require("nodemailer");

// Create reusable transporter object using Gmail SMTP
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER || "vardineedivijju@gmail.com",
    pass: process.env.EMAIL_PASSWORD || "ibnh dyrn fuvb ybit",
  },
});

/**
 * Send email notification
 * @param {string} to - Recipient email address
 * @param {string} subject - Email subject
 * @param {string} text - Plain text content
 * @param {string} html - HTML content (optional)
 */
const sendEmail = async (to, subject, text, html = null) => {
  try {
    const mailOptions = {
      from: `"JourneyBuilder" <${process.env.EMAIL_USER || "vardineedivijju@gmail.com"}>`,
      to: to,
      subject: subject,
      text: text,
      html: html || text,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent successfully:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Error sending email:", error);
    throw new Error("Failed to send email: " + error.message);
  }
};

/**
 * Send journey progress notification
 */
const sendJourneyProgressNotification = async (
  studentEmail,
  journeyTitle,
  progress,
) => {
  const subject = `Journey Progress Update: ${journeyTitle}`;
  const text = `
    Hi there!
    
    Your progress on "${journeyTitle}" has been updated to ${progress}%.
    
    Keep up the great work!
    
    Best regards,
    JourneyBuilder Team
  `;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #ffa500;">Journey Progress Update</h2>
      <p>Hi there!</p>
      <p>Your progress on <strong>${journeyTitle}</strong> has been updated to <strong>${progress}%</strong>.</p>
      <div style="background: #f0f0f0; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <div style="background: #e0e0e0; height: 20px; border-radius: 10px; overflow: hidden;">
          <div style="background: linear-gradient(90deg, #ffa500 0%, #ff8c00 100%); height: 100%; width: ${progress}%;"></div>
        </div>
      </div>
      <p>Keep up the great work!</p>
      <p style="color: #666; font-size: 0.9em;">Best regards,<br/>JourneyBuilder Team</p>
    </div>
  `;

  return await sendEmail(studentEmail, subject, text, html);
};

/**
 * Send journey milestone notification
 */
const sendJourneyMilestoneNotification = async (
  studentEmail,
  journeyTitle,
  milestoneName,
) => {
  const subject = `Milestone Achieved: ${milestoneName}`;
  const text = `
    Congratulations!
    
    You've completed "${milestoneName}" in your journey: ${journeyTitle}
    
    Keep pushing forward!
    
    Best regards,
    JourneyBuilder Team
  `;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #4caf50;">🎉 Milestone Achieved!</h2>
      <p>Congratulations!</p>
      <p>You've completed <strong>${milestoneName}</strong> in your journey: <strong>${journeyTitle}</strong></p>
      <div style="background: #e8f5e9; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
        <span style="font-size: 48px;">🏆</span>
        <p style="margin-top: 10px; color: #2e7d32; font-weight: bold;">Great Job!</p>
      </div>
      <p>Keep pushing forward!</p>
      <p style="color: #666; font-size: 0.9em;">Best regards,<br/>JourneyBuilder Team</p>
    </div>
  `;

  return await sendEmail(studentEmail, subject, text, html);
};

/**
 * Send daily reminder notification
 */
const sendDailyReminderNotification = async (
  studentEmail,
  journeyTitle,
  todaysTasks,
) => {
  const subject = `Daily Reminder: ${journeyTitle}`;
  const tasksList = todaysTasks
    .map((task, index) => `${index + 1}. ${task}`)
    .join("\n");

  const text = `
    Good morning!
    
    Here are your tasks for today in "${journeyTitle}":
    
    ${tasksList}
    
    Have a productive day!
    
    Best regards,
    JourneyBuilder Team
  `;

  const tasksHtml = todaysTasks
    .map(
      (task, index) =>
        `<li style="padding: 8px 0; border-bottom: 1px solid #e0e0e0;">${task}</li>`,
    )
    .join("");

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #ffa500;">📚 Daily Reminder</h2>
      <p>Good morning!</p>
      <p>Here are your tasks for today in <strong>${journeyTitle}</strong>:</p>
      <ul style="list-style: none; padding: 0; background: #f9f9f9; border-radius: 8px; padding: 15px;">
        ${tasksHtml}
      </ul>
      <p>Have a productive day!</p>
      <p style="color: #666; font-size: 0.9em;">Best regards,<br/>JourneyBuilder Team</p>
    </div>
  `;

  return await sendEmail(studentEmail, subject, text, html);
};

module.exports = {
  sendEmail,
  sendJourneyProgressNotification,
  sendJourneyMilestoneNotification,
  sendDailyReminderNotification,
};
