# Email Tracking API - Quick Reference

This document provides a simplified overview of the email tracking API endpoints for frontend integration.

## Base URL

```
https://your-api-domain.com/api
```

## Authentication

Most endpoints require authentication using a JWT token:

```
Authorization: Bearer <your_jwt_token>
```

## Email Tracking Endpoints

### Create Tracking Pixel

- **URL**: `/email-tracker`
- **Method**: `POST`
- **Auth**: Required
- **Body**:
  ```json
  {
    "emailSubject": "Meeting Tomorrow",
    "recipientEmail": "client@example.com",
    "recipientName": "Client Name",
    "sentFrom": "Outlook Plugin"
  }
  ```
- **Response**: Returns tracking ID and pixel URL

### Track Email Open (Pixel)

- **URL**: `/email-tracker/pixel/:trackingId`
- **Method**: `GET`
- **Auth**: Not required
- **Response**: 1x1 transparent pixel image

### Track Link Click

- **URL**: `/email-tracker/link/:trackingId`
- **Method**: `GET`
- **Query**: `url` - The original URL to redirect to
- **Auth**: Not required
- **Response**: Redirects to the original URL

### Get All Trackers

- **URL**: `/email-tracker`
- **Method**: `GET`
- **Query**: 
  - `page`: Page number (default: 1)
  - `limit`: Items per page (default: 10)
  - `search`: Search term
- **Auth**: Required
- **Response**: List of trackers with pagination

### Get Tracker Details

- **URL**: `/email-tracker/:id`
- **Method**: `GET`
- **Auth**: Required
- **Response**: Tracker details with events

### Get Overview Statistics

- **URL**: `/email-tracker/stats/overview`
- **Method**: `GET`
- **Query**: `timeframe` - Time period (today, week, month, year)
- **Auth**: Required
- **Response**: Email statistics overview

### Get Device Distribution

- **URL**: `/email-tracker/stats/devices`
- **Method**: `GET`
- **Query**: `timeframe` - Time period (today, week, month, year)
- **Auth**: Required
- **Response**: Device distribution statistics

## Activities Endpoints

### Get Activities List

- **URL**: `/activities`
- **Method**: `GET`
- **Query**: 
  - `page`: Page number (default: 1)
  - `limit`: Items per page (default: 10)
  - `search`: Search term
- **Auth**: Required
- **Response**: List of activities with statistics

### Get Activity Events

- **URL**: `/activities/:activityId/events`
- **Method**: `GET`
- **Auth**: Required
- **Response**: Activity details with events

### Export Activities

- **URL**: `/activities/export`
- **Method**: `GET`
- **Query**: 
  - `format`: Export format (csv, xlsx, pdf)
  - `timeframe`: Time period
  - `startDate`: Start date for custom timeframe
  - `endDate`: End date for custom timeframe
  - `search`: Search term
- **Auth**: Required
- **Response**: File download

## Integration Example

```javascript
// Create tracking pixel
async function createTrackingPixel(emailDetails) {
  const response = await fetch('https://your-api-domain.com/api/email-tracker', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${userToken}`
    },
    body: JSON.stringify(emailDetails)
  });
  
  const data = await response.json();
  
  if (data.success) {
    // Add tracking pixel to email HTML
    const emailHtml = `
      <p>Your email content here...</p>
      <img src="${data.pixelUrl}" width="1" height="1" alt="" style="display:none">
    `;
    
    // Wrap links with tracking
    const wrappedHtml = wrapLinksWithTracking(emailHtml, data.trackingId);
    
    return {
      processedHtml: wrappedHtml,
      trackingId: data.trackingId
    };
  }
}

// Wrap links with tracking
function wrapLinksWithTracking(html, trackingId) {
  return html.replace(
    /<a\s+(?:[^>]*?\s+)?href=(["'])(http[^"']+)\1/gi,
    `<a href="$1https://your-api-domain.com/api/email-tracker/link/${trackingId}?url=$2$1"`
  );
}
``` 