# Email Tracking Pixel API Documentation

This document provides detailed information about the Email Tracking Pixel API, which allows you to track when, where, and how many times your emails are opened.

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [API Endpoints](#api-endpoints)
   - [Create Tracking Pixel](#create-tracking-pixel)
   - [Track Email Open](#track-email-open)
   - [Track Link Click](#track-link-click)
   - [Get Email Trackers](#get-email-trackers)
   - [Get Email Tracker Details](#get-email-tracker-details)
   - [Get Email Statistics](#get-email-statistics)
   - [Get Device Distribution](#get-device-distribution)
   - [Export Email Tracking Data](#export-email-tracking-data)
4. [Integration Guide](#integration-guide)
   - [Outlook Plugin Integration](#outlook-plugin-integration)
   - [Web Application Integration](#web-application-integration)
5. [Best Practices](#best-practices)
6. [Troubleshooting](#troubleshooting)

## Overview

The Email Tracking Pixel API allows you to track when recipients open your emails and click on links within them. It works by embedding a small, invisible image (tracking pixel) in your emails and wrapping links with tracking URLs.

When a recipient opens an email, their email client loads the tracking pixel, which sends a request to our server. This request is logged, along with information about the device, location, and time.

Similarly, when a recipient clicks a link in your email, they are first redirected through our server, which logs the click event, and then to the original destination.

## Authentication

All API endpoints (except for the tracking pixel and link click endpoints) require authentication using a JWT token.

Include the token in the `Authorization` header of your requests:

```
Authorization: Bearer <your_jwt_token>
```

## API Endpoints

### Create Tracking Pixel

Creates a new tracking pixel for an email.

**Endpoint:** `POST /api/email-tracker`

**Authentication:** Required

**Request Body:**

```json
{
  "emailSubject": "Meeting Follow-up",
  "recipientEmail": "john.doe@example.com",
  "recipientName": "John Doe",
  "sentFrom": "Outlook Plugin"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": 123,
    "trackingId": "550e8400-e29b-41d4-a716-446655440000",
    "trackingPixelUrl": "https://your-api-url/api/email-tracker/pixel/550e8400-e29b-41d4-a716-446655440000",
    "trackingInfo": {
      "id": 123,
      "userId": 456,
      "trackingId": "550e8400-e29b-41d4-a716-446655440000",
      "emailSubject": "Meeting Follow-up",
      "recipientEmail": "john.doe@example.com",
      "recipientName": "John Doe",
      "sentFrom": "Outlook Plugin",
      "sentDate": "2023-06-15T10:30:45Z",
      "created_at": "2023-06-15T10:30:45Z",
      "updated_at": "2023-06-15T10:30:45Z"
    }
  }
}
```

### Track Email Open

Tracks when an email is opened. This endpoint is called automatically when the tracking pixel is loaded.

**Endpoint:** `GET /api/email-tracker/pixel/:trackingId`

**Authentication:** Not required

**Response:**

A transparent 1x1 pixel GIF image.

### Track Link Click

Tracks when a link in an email is clicked. This endpoint is called automatically when a tracked link is clicked.

**Endpoint:** `GET /api/email-tracker/link/:trackingId`

**Query Parameters:**

- `url` (required): The original URL to redirect to

**Authentication:** Not required

**Response:**

Redirects to the original URL.

### Get Email Trackers

Gets a list of all email trackers for the current user.

**Endpoint:** `GET /api/email-tracker`

**Query Parameters:**

- `page` (optional): Page number (default: 0)
- `size` (optional): Page size (default: 10)
- `search` (optional): Search term
- `timeFilter` (optional): Time filter (options: "last7days", "last30days", "last90days", default: "last90days")

**Authentication:** Required

**Response:**

```json
{
  "success": true,
  "content": [
    {
      "id": 123,
      "emailSubject": "Meeting Follow-up",
      "recipientEmail": "john.doe@example.com",
      "recipientName": "John Doe",
      "sentFrom": "Outlook Plugin",
      "sentDate": "2023-06-15T10:30:45Z",
      "created_at": "2023-06-15T10:30:45Z",
      "eventCount": 3
    },
    // More trackers...
  ],
  "pageable": {
    "pageNumber": 0,
    "pageSize": 10,
    "totalElements": 25,
    "totalPages": 3
  }
}
```

### Get Email Tracker Details

Gets details about a specific email tracker, including all events.

**Endpoint:** `GET /api/email-tracker/:id`

**Authentication:** Required

**Response:**

```json
{
  "success": true,
  "data": {
    "activityId": 123,
    "recipient": {
      "name": "John Doe",
      "email": "john.doe@example.com"
    },
    "subject": "Meeting Follow-up",
    "sentDate": "2023-06-15T10:30:45Z",
    "sentFrom": "Outlook Plugin",
    "events": [
      {
        "id": 456,
        "type": "opened",
        "timestamp": "2023-06-15T14:20:30Z",
        "formattedTimestamp": "Jun 15, 2023, 2:20:30 PM",
        "location": "New York, USA",
        "device": "Chrome on Windows",
        "ip": "192.168.1.1"
      },
      {
        "id": 457,
        "type": "clicked",
        "timestamp": "2023-06-15T14:22:15Z",
        "formattedTimestamp": "Jun 15, 2023, 2:22:15 PM",
        "location": "New York, USA",
        "device": "Chrome on Windows",
        "ip": "192.168.1.1",
        "linkUrl": "https://example.com/meeting-details"
      },
      // More events...
    ]
  }
}
```

### Get Email Statistics

Gets statistics about email tracking.

**Endpoint:** `GET /api/email-tracker/stats/overview`

**Query Parameters:**

- `timeFilter` (optional): Time filter (options: "last7days", "last30days", "last90days", default: "last90days")

**Authentication:** Required

**Response:**

```json
{
  "success": true,
  "data": {
    "emailsSent": {
      "value": 100,
      "formattedValue": "100",
      "change": "25.0",
      "trend": "up"
    },
    "emailsOpened": {
      "value": 75,
      "formattedValue": "75",
      "change": "15.0",
      "trend": "up"
    },
    "linksClicked": {
      "value": 30,
      "formattedValue": "30",
      "change": "-5.0",
      "trend": "down"
    }
  }
}
```

### Get Device Distribution

Gets the distribution of devices used to open emails.

**Endpoint:** `GET /api/email-tracker/stats/devices`

**Query Parameters:**

- `timeRange` (optional): Time range (options: "7d", "30d", "90d", default: "7d")

**Authentication:** Required

**Response:**

```json
{
  "success": true,
  "deviceData": [
    {
      "name": "Desktop",
      "value": 65
    },
    {
      "name": "Mobile",
      "value": 30
    },
    {
      "name": "Tablet",
      "value": 5
    }
  ]
}
```

### Export Email Tracking Data

Exports email tracking data in various formats.

**Endpoint:** `GET /api/email-tracker/export`

**Query Parameters:**

- `format` (optional): Export format (options: "csv", "xlsx", "pdf", default: "csv")
- `timeFilter` (optional): Time filter (options: "last7days", "last30days", "last90days", default: "last90days")
- `search` (optional): Search term

**Authentication:** Required

**Response:**

A file download in the specified format.

## Integration Guide

### Outlook Plugin Integration

To integrate the Email Tracking Pixel API with an Outlook plugin:

1. **Create a tracking pixel for each email:**

```javascript
async function createTrackingPixel(emailDetails) {
  const response = await fetch('https://your-api-url/api/email-tracker', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${userToken}`
    },
    body: JSON.stringify({
      emailSubject: emailDetails.subject,
      recipientEmail: emailDetails.to,
      recipientName: emailDetails.toName,
      sentFrom: 'Outlook Plugin'
    })
  });
  
  const data = await response.json();
  return data.data;
}
```

2. **Add the tracking pixel to the email HTML:**

```javascript
function addTrackingPixelToEmail(emailHtml, trackingPixelUrl) {
  const trackingPixelHtml = `<img src="${trackingPixelUrl}" width="1" height="1" alt="" style="display:none" />`;
  
  if (emailHtml.includes('</body>')) {
    return emailHtml.replace('</body>', `${trackingPixelHtml}</body>`);
  }
  
  return emailHtml + trackingPixelHtml;
}
```

3. **Wrap links with tracking URLs:**

```javascript
function wrapLinksWithTracking(emailHtml, trackingId, apiBaseUrl) {
  const linkRegex = /<a\s+(?:[^>]*?\s+)?href="([^"]*)"([^>]*)>(.*?)<\/a>/gi;
  
  return emailHtml.replace(linkRegex, (match, url, attributes, text) => {
    if (url.includes('/api/email-tracker/link/') || url.startsWith('mailto:')) {
      return match;
    }
    
    const trackingUrl = `${apiBaseUrl}/api/email-tracker/link/${trackingId}?url=${encodeURIComponent(url)}`;
    return `<a href="${trackingUrl}"${attributes}>${text}</a>`;
  });
}
```

4. **Process the email before sending:**

```javascript
async function processEmailBeforeSend(emailDetails) {
  const trackingData = await createTrackingPixel(emailDetails);
  
  let processedHtml = addTrackingPixelToEmail(
    emailDetails.htmlBody,
    trackingData.trackingPixelUrl
  );
  
  processedHtml = wrapLinksWithTracking(
    processedHtml,
    trackingData.trackingId,
    'https://your-api-url'
  );
  
  return processedHtml;
}
```

### Web Application Integration

To integrate the Email Tracking Pixel API with a web application:

1. **Create a tracking pixel for each email:**

```javascript
async function createTrackingPixel(emailDetails) {
  const response = await fetch('https://your-api-url/api/email-tracker', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${userToken}`
    },
    body: JSON.stringify({
      emailSubject: emailDetails.subject,
      recipientEmail: emailDetails.to,
      recipientName: emailDetails.toName,
      sentFrom: 'Web App'
    })
  });
  
  const data = await response.json();
  return data.data;
}
```

2. **Add the tracking pixel to the email HTML:**

```javascript
function addTrackingPixelToEmail(emailHtml, trackingPixelUrl) {
  return emailHtml + `<img src="${trackingPixelUrl}" width="1" height="1" alt="" style="display:none" />`;
}
```

3. **Wrap links with tracking URLs:**

```javascript
function wrapLinksWithTracking(emailHtml, trackingId, apiBaseUrl) {
  const linkRegex = /<a\s+(?:[^>]*?\s+)?href="([^"]*)"([^>]*)>(.*?)<\/a>/gi;
  
  return emailHtml.replace(linkRegex, (match, url, attributes, text) => {
    if (url.includes('/api/email-tracker/link/') || url.startsWith('mailto:')) {
      return match;
    }
    
    const trackingUrl = `${apiBaseUrl}/api/email-tracker/link/${trackingId}?url=${encodeURIComponent(url)}`;
    return `<a href="${trackingUrl}"${attributes}>${text}</a>`;
  });
}
```

4. **Process the email before sending:**

```javascript
async function processEmailBeforeSend(emailDetails) {
  const trackingData = await createTrackingPixel(emailDetails);
  
  let processedHtml = addTrackingPixelToEmail(
    emailDetails.htmlBody,
    trackingData.trackingPixelUrl
  );
  
  processedHtml = wrapLinksWithTracking(
    processedHtml,
    trackingData.trackingId,
    'https://your-api-url'
  );
  
  return processedHtml;
}
```

## Best Practices

1. **Privacy Considerations:**
   - Inform recipients that you are tracking email opens and clicks
   - Include a privacy policy that explains how you use tracking data
   - Provide an opt-out mechanism

2. **Performance:**
   - Use caching for frequently accessed data
   - Implement rate limiting to prevent abuse
   - Optimize database queries for large datasets

3. **Security:**
   - Use HTTPS for all API endpoints
   - Implement proper authentication and authorization
   - Validate and sanitize all user inputs

4. **Reliability:**
   - Implement error handling and logging
   - Set up monitoring and alerting
   - Have a fallback mechanism in case tracking fails

## Troubleshooting

### Common Issues

1. **Tracking pixel not loading:**
   - Check if the recipient's email client blocks images
   - Verify that the tracking pixel URL is correct
   - Ensure the tracking pixel is properly embedded in the email

2. **Link tracking not working:**
   - Check if the links are properly wrapped with tracking URLs
   - Verify that the tracking ID is valid
   - Ensure the redirect URL is properly encoded

3. **API authentication errors:**
   - Check if the JWT token is valid and not expired
   - Verify that the token is included in the Authorization header
   - Ensure the user has the necessary permissions

### Debugging

1. **Check the server logs for errors**
2. **Use the browser developer tools to inspect network requests**
3. **Test the API endpoints using a tool like Postman**

For additional help, please contact our support team at support@example.com. 