const Notification = require('../models/Notification');
const User = require('../models/User');
const { sendMail, template } = require('./mailer');

/**
 * Create an in-app notification and optionally send an email.
 *
 * @param {ObjectId|string} userId
 * @param {string} title
 * @param {string} message
 * @param {{ sendEmail?: boolean }} [options]
 */
module.exports = async (userId, title, message, { sendEmail = true } = {}) => {
  try {
    if (!userId) return false;

    // 1. Create in-app notification
    await Notification.create({
      user: userId,
      title,
      message,
    });

    if (!sendEmail) return true;

    // 2. Find user's email
    const user = await User.findById(userId).select('email');

    // 3. Send email if email exists
    if (user?.email) {
      const result = await sendMail({
        to: user.email,
        subject: `[Placement Cell] ${title}`,
        text: message,
        html: template(title, message),
      });

      if (!result?.success) {
        console.error(
          `Email notification failed for ${user.email}:`,
          result?.error || 'Unknown error'
        );
      }
    }

    return true;
  } catch (error) {
    console.error('Notify failed:', error.message);
    return false;
  }
};
