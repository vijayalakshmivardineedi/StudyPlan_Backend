# Email Notification Setup Guide

This guide explains how to set up email notifications for JourneyBuilder.

## Prerequisites

1. A Gmail account for sending notifications
2. Google App Password (not your regular Gmail password)

## How to Get a Google App Password

1. Go to your Google Account settings: https://myaccount.google.com/
2. Navigate to **Security**
3. Enable **2-Step Verification** if not already enabled
4. Scroll down to **App passwords**
5. Click **App passwords** and sign in
6. Select **Mail** and **Other (Custom name)**
7. Enter "JourneyBuilder" as the name
8. Click **Generate**
9. Copy the 16-character app password (it will look like: `jmhz czup akyt qbmb`)

## Configuration

1. Open your `.env` file in the `llm` folder
2. Add or update these variables:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=jmhz czup akyt qbmb
```

Replace `your-email@gmail.com` with your Gmail address and the app password with the one you generated.

## Installation

Install nodemailer package (if not already installed):

```bash
cd llm
npm install nodemailer
```

## Features

### Toggle Notifications per Journey

- Each journey has a notification toggle button in the History page
- Click the toggle to enable/disable email notifications for that specific journey
- When enabled, you'll receive a confirmation email

### Types of Notifications

1. **Progress Updates** - Notified when journey progress is updated
2. **Milestone Achievements** - Notified when you complete topics or subtopics
3. **Daily Reminders** - Daily task reminders for active journeys

### API Endpoints

- **PATCH** `/api/journeys/:id/notifications` - Toggle notifications for a journey
  - Body: `{ "enabled": true/false }`
  - Requires authentication

### Email Service Functions

Located in `src/config/email.js`:

- `sendEmail(to, subject, text, html)` - General email sender
- `sendJourneyProgressNotification(email, title, progress)` - Progress updates
- `sendJourneyMilestoneNotification(email, title, milestone)` - Milestone alerts
- `sendDailyReminderNotification(email, title, tasks)` - Daily reminders

## Testing

To test if email configuration is working:

1. Start the backend server: `npm start`
2. Go to the History page in the frontend
3. Toggle notifications for any journey
4. Check your email for the confirmation message

## Troubleshooting

### "Failed to send email" error

- Verify your Gmail credentials in `.env`
- Ensure you're using an App Password, not your regular password
- Check if 2-Step Verification is enabled on your Google Account
- Make sure "Less secure app access" is NOT needed (App Passwords work without it)

### Emails not being received

- Check your spam folder
- Verify the student email address in the database
- Check server logs for any errors

### Gmail blocking emails

- Use App Passwords instead of regular password
- Ensure your Gmail account is in good standing
- Check Google Account security settings

## Security Notes

- Never commit your `.env` file to version control
- Keep your App Password secure
- Rotate App Passwords periodically
- Use different App Passwords for different applications

## Database Schema

The `JourneyRoadmap` model now includes:

```javascript
notificationsEnabled: {
  type: Boolean,
  default: false
}
```

This field tracks whether notifications are enabled for each journey.
