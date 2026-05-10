const cron = require('node-cron');
const Application = require('../models/Application');
const Notification = require('../models/Notification');

const startReminderScheduler = () => {
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      const fiveMinAgo = new Date(now.getTime() - 5 * 60 * 1000);

      // Only find reminders that became due within the last 5 minutes (not old ones from the past)
      const applications = await Application.find({
        'reminders.isCompleted': false,
        'reminders.date': { $gte: fiveMinAgo, $lte: now },
      });

      for (const app of applications) {
        for (const reminder of app.reminders) {
          // Skip completed, future, or old reminders (only process ones due within last 5 min)
          if (reminder.isCompleted || reminder.date > now || reminder.date < fiveMinAgo) continue;

          // Check if we already sent a notification for this reminder
          const existingNotif = await Notification.findOne({
            user: app.user,
            message: { $regex: `Reminder: "${reminder.title}"` },
            link: `/applications/${app._id}`,
            type: 'reminder',
          });

          if (existingNotif) continue;

          // Create due notification
          await Notification.create({
            user: app.user,
            title: 'Reminder Due',
            message: `Reminder: "${reminder.title}" for ${app.company} - ${app.position} is due now.`,
            type: 'reminder',
            link: `/applications/${app._id}`,
          });

          console.log(`Reminder notification sent: "${reminder.title}" for ${app.company}`);
        }
      }
    } catch (error) {
      console.error('Reminder scheduler error:', error.message);
    }
  });

  console.log('Reminder scheduler started (runs every minute)');
};

module.exports = startReminderScheduler;
