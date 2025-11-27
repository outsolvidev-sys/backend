# Email Tracking API

This API provides functionality for tracking email opens and link clicks for an Outlook plugin. It allows users to see when, where, and how many times their emails are opened.

## Features

- Track email opens with a tracking pixel
- Track link clicks with a redirect
- View detailed analytics about email opens and clicks
- Export tracking data in various formats (CSV, XLSX, PDF)
- User authentication and management
- Team/group management

## Setup

1. Clone the repository
2. Install dependencies:
   ```
   npm install
   ```
3. Set up environment variables:
   - Create `.env.development` for development environment
   - Create `.env.production` for production environment

4. Run the server:
   ```
   # Development mode
   npm run dev

   # Production mode
   NODE_ENV=production npm start
   ```

## Environment Variables

- `NODE_ENV`: Environment mode (development/production)
- `PORT`: Server port
- `DB_HOST`: Database host
- `DB_USER`: Database user
- `DB_PASS`: Database password
- `DB_NAME`: Database name
- `DB_DIALECT`: Database dialect (mysql)
- `JWT_SECRET`: Secret key for JWT
- `EMAIL_USER`: Email for sending notifications
- `EMAIL_PASS`: Password for email account
- `BASE_URL`: Base URL of the API (for tracking pixel and links)
- `SSL_CA_FILE`: Path to SSL CA file (if using SSL)

## API Endpoints

### Authentication

- `POST /api/auth/login`: User login
- `POST /api/auth/register`: User registration
- `GET /api/auth/verify-email/:token`: Email verification
- `POST /api/auth/resend-verification`: Resend verification email
- `POST /api/auth/refresh-token`: Refresh JWT token
- `POST /api/auth/forgot-password`: Request password reset
- `POST /api/auth/reset-password`: Reset password
- `POST /api/auth/logout`: User logout

### User Management

- `GET /api/user/profile`: Get current user profile
- `PUT /api/user/profile`: Update user profile
- `PUT /api/user/change-password`: Change password
- `GET /api/user`: Get all users
- `GET /api/user/:userId`: Get user by ID
- `POST /api/user/invite`: Invite user
- `PUT /api/user/:userId`: Update user
- `DELETE /api/user/:userId`: Delete user

### Team Management

- `GET /api/group`: Get all teams
- `GET /api/group/:teamId`: Get team by ID
- `POST /api/group`: Create team
- `PUT /api/group/:teamId`: Update team
- `DELETE /api/group/:teamId`: Delete team

### Email Tracking

- `POST /api/email-tracker`: Create a new email tracker
- `GET /api/email-tracker/pixel/:trackingId`: Track email open via pixel
- `GET /api/email-tracker/link/:trackingId`: Track link click
- `GET /api/email-tracker`: Get all email trackers
- `GET /api/email-tracker/:id`: Get email tracker by ID with events
- `GET /api/email-tracker/stats/overview`: Get email statistics
- `GET /api/email-tracker/stats/devices`: Get device distribution
- `GET /api/email-tracker/export`: Export email tracking data

### Email Insights

- `GET /api/email-insights/stats`: Get email statistics
- `GET /api/email-insights/chart-data`: Get email activity chart data
- `GET /api/email-insights/device-distribution`: Get device distribution
- `GET /api/email-insights/campaigns`: Get recent campaigns
- `GET /api/email-insights/export`: Export email insights

### Activities

- `GET /api/activities/stats`: Get activity statistics
- `GET /api/activities`: Get activities list
- `GET /api/activities/:activityId/events`: Get activity details
- `GET /api/activities/export`: Export activities

## Outlook Plugin Integration

To integrate with the Outlook plugin:

1. Create a tracking pixel for each email:
   ```
   POST /api/email-tracker
   ```

2. Insert the tracking pixel in the email HTML:
   ```html
   <img src="https://your-api-url/api/email-tracker/pixel/{trackingId}" width="1" height="1" alt="" />
   ```

3. Wrap links in the email with the tracking URL:
   ```html
   <a href="https://your-api-url/api/email-tracker/link/{trackingId}?url=https://original-link.com">Click here</a>
   ```

4. Use the API endpoints to retrieve and display tracking data in your web portal.

## License

This project is licensed under the MIT License. 