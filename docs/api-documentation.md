# Email Tracking API Documentation

This document provides a comprehensive overview of all available API endpoints for the Email Tracking system. Use this as a reference for frontend integration.

## Base URL

```
https://your-api-domain.com/api
```

## Authentication

Most endpoints require authentication using a JWT token. Include the token in the request header:

```
Authorization: Bearer <your_jwt_token>
```

## API Endpoints

### Authentication

#### Register User

- **URL**: `/auth/register`
- **Method**: `POST`
- **Authentication**: Not required
- **Request Body**:
  ```json
  {
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securepassword"
  }
  ```
- **Response**: 
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    },
    "token": "jwt_token_here"
  }
  ```

#### Login

- **URL**: `/auth/login`
- **Method**: `POST`
- **Authentication**: Not required
- **Request Body**:
  ```json
  {
    "email": "john@example.com",
    "password": "securepassword"
  }
  ```
- **Response**: 
  ```json
  {
    "success": true,
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    },
    "token": "jwt_token_here"
  }
  ```

#### Verify Email

- **URL**: `/auth/verify-email/:token`
- **Method**: `GET`
- **Authentication**: Not required
- **Response**: 
  ```json
  {
    "success": true,
    "message": "Email verified successfully"
  }
  ```

### User Management

#### Get User Profile

- **URL**: `/users/profile`
- **Method**: `GET`
- **Authentication**: Required
- **Response**: 
  ```json
  {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "member",
    "is_verified": true
  }
  ```

#### Update User Profile

- **URL**: `/users/profile`
- **Method**: `PUT`
- **Authentication**: Required
- **Request Body**:
  ```json
  {
    "name": "John Updated",
    "address_line": "123 Main St",
    "city": "New York",
    "state": "NY",
    "country": "USA",
    "zip_code": "10001"
  }
  ```
- **Response**: 
  ```json
  {
    "success": true,
    "message": "Profile updated successfully",
    "user": {
      "id": 1,
      "name": "John Updated",
      "email": "john@example.com",
      "address_line": "123 Main St",
      "city": "New York",
      "state": "NY",
      "country": "USA",
      "zip_code": "10001"
    }
  }
  ```

### Team Management

#### Create Group

- **URL**: `/groups`
- **Method**: `POST`
- **Authentication**: Required
- **Request Body**:
  ```json
  {
    "name": "Marketing Team",
    "manager_name": "Jane Doe",
    "manager_email": "jane@example.com"
  }
  ```
- **Response**: 
  ```json
  {
    "success": true,
    "message": "Group created successfully",
    "group": {
      "id": 1,
      "name": "Marketing Team",
      "manager_name": "Jane Doe",
      "manager_email": "jane@example.com",
      "owner_id": 1
    }
  }
  ```

#### Get User Groups

- **URL**: `/groups`
- **Method**: `GET`
- **Authentication**: Required
- **Response**: 
  ```json
  {
    "groups": [
      {
        "id": 1,
        "name": "Marketing Team",
        "manager_name": "Jane Doe",
        "manager_email": "jane@example.com",
        "owner_id": 1,
        "members_count": 3
      }
    ]
  }
  ```

#### Get Group Details

- **URL**: `/groups/:id`
- **Method**: `GET`
- **Authentication**: Required
- **Response**: 
  ```json
  {
    "id": 1,
    "name": "Marketing Team",
    "manager_name": "Jane Doe",
    "manager_email": "jane@example.com",
    "owner_id": 1,
    "members": [
      {
        "id": 1,
        "name": "John Doe",
        "email": "john@example.com",
        "role": "admin"
      },
      {
        "id": 2,
        "name": "Jane Doe",
        "email": "jane@example.com",
        "role": "member"
      }
    ]
  }
  ```

#### Invite User to Group

- **URL**: `/invites`
- **Method**: `POST`
- **Authentication**: Required
- **Request Body**:
  ```json
  {
    "email": "newuser@example.com",
    "group_id": 1,
    "role": "member"
  }
  ```
- **Response**: 
  ```json
  {
    "success": true,
    "message": "Invitation sent successfully",
    "invite": {
      "id": 1,
      "email": "newuser@example.com",
      "group_id": 1,
      "role": "member",
      "status": "pending",
      "expires_at": "2023-04-01T00:00:00.000Z"
    }
  }
  ```

#### Accept Invitation

- **URL**: `/invites/accept/:token`
- **Method**: `GET`
- **Authentication**: Not required
- **Response**: 
  ```json
  {
    "success": true,
    "message": "Invitation accepted successfully"
  }
  ```

### Email Tracking

#### Create Tracking Pixel

- **URL**: `/email-tracker`
- **Method**: `POST`
- **Authentication**: Required
- **Request Body**:
  ```json
  {
    "emailSubject": "Meeting Tomorrow",
    "recipientEmail": "client@example.com",
    "recipientName": "Client Name",
    "sentFrom": "Outlook Plugin"
  }
  ```
- **Response**: 
  ```json
  {
    "success": true,
    "trackingId": "550e8400-e29b-41d4-a716-446655440000",
    "pixelUrl": "https://your-api-domain.com/api/email-tracker/pixel/550e8400-e29b-41d4-a716-446655440000",
    "tracker": {
      "id": 1,
      "userId": 1,
      "trackingId": "550e8400-e29b-41d4-a716-446655440000",
      "emailSubject": "Meeting Tomorrow",
      "recipientEmail": "client@example.com",
      "recipientName": "Client Name",
      "sentFrom": "Outlook Plugin",
      "sentDate": "2023-03-15T12:00:00.000Z"
    }
  }
  ```

#### Track Email Open (Pixel)

- **URL**: `/email-tracker/pixel/:trackingId`
- **Method**: `GET`
- **Authentication**: Not required
- **Response**: A 1x1 transparent pixel image

#### Track Link Click

- **URL**: `/email-tracker/link/:trackingId`
- **Method**: `GET`
- **Query Parameters**:
  - `url`: The original URL to redirect to
- **Authentication**: Not required
- **Response**: Redirects to the original URL

#### Get All Trackers

- **URL**: `/email-tracker`
- **Method**: `GET`
- **Query Parameters**:
  - `page`: Page number (default: 1)
  - `limit`: Items per page (default: 10)
  - `search`: Search term for email subject, recipient email, or recipient name
- **Authentication**: Required
- **Response**: 
  ```json
  {
    "trackers": [
      {
        "id": 1,
        "trackingId": "550e8400-e29b-41d4-a716-446655440000",
        "emailSubject": "Meeting Tomorrow",
        "recipientEmail": "client@example.com",
        "recipientName": "Client Name",
        "sentDate": "2023-03-15T12:00:00.000Z",
        "openCount": 2,
        "clickCount": 1,
        "lastOpenedAt": "2023-03-15T14:30:00.000Z"
      }
    ],
    "pagination": {
      "total": 25,
      "pages": 3,
      "currentPage": 1,
      "limit": 10
    }
  }
  ```

#### Get Tracker Details

- **URL**: `/email-tracker/:id`
- **Method**: `GET`
- **Authentication**: Required
- **Response**: 
  ```json
  {
    "id": 1,
    "trackingId": "550e8400-e29b-41d4-a716-446655440000",
    "emailSubject": "Meeting Tomorrow",
    "recipientEmail": "client@example.com",
    "recipientName": "Client Name",
    "sentFrom": "Outlook Plugin",
    "sentDate": "2023-03-15T12:00:00.000Z",
    "events": [
      {
        "id": 1,
        "eventType": "opened",
        "timestamp": "2023-03-15T13:00:00.000Z",
        "ipAddress": "192.168.1.1",
        "device": "iPhone",
        "location": "New York, USA"
      },
      {
        "id": 2,
        "eventType": "clicked",
        "timestamp": "2023-03-15T13:05:00.000Z",
        "ipAddress": "192.168.1.1",
        "device": "iPhone",
        "location": "New York, USA",
        "linkUrl": "https://example.com/meeting-details"
      }
    ]
  }
  ```

### Email Insights

#### Get Overview Statistics

- **URL**: `/email-tracker/stats/overview`
- **Method**: `GET`
- **Query Parameters**:
  - `timeframe`: Time period (today, week, month, year)
- **Authentication**: Required
- **Response**: 
  ```json
  {
    "totalEmails": 150,
    "openRate": 68.5,
    "clickRate": 42.3,
    "averageOpenTime": "3.5 hours",
    "topDevices": [
      { "device": "iPhone", "count": 45, "percentage": 30 },
      { "device": "Chrome", "count": 40, "percentage": 26.7 },
      { "device": "Outlook", "count": 35, "percentage": 23.3 }
    ],
    "topLocations": [
      { "location": "New York, USA", "count": 50, "percentage": 33.3 },
      { "location": "London, UK", "count": 30, "percentage": 20 },
      { "location": "Toronto, Canada", "count": 25, "percentage": 16.7 }
    ]
  }
  ```

#### Get Device Distribution

- **URL**: `/email-tracker/stats/devices`
- **Method**: `GET`
- **Query Parameters**:
  - `timeframe`: Time period (today, week, month, year)
- **Authentication**: Required
- **Response**: 
  ```json
  {
    "devices": [
      { "device": "iPhone", "count": 45, "percentage": 30 },
      { "device": "Chrome", "count": 40, "percentage": 26.7 },
      { "device": "Outlook", "count": 35, "percentage": 23.3 },
      { "device": "Gmail", "count": 20, "percentage": 13.3 },
      { "device": "Safari", "count": 10, "percentage": 6.7 }
    ]
  }
  ```

### Activities

#### Get Activities List

- **URL**: `/activities`
- **Method**: `GET`
- **Query Parameters**:
  - `page`: Page number (default: 1)
  - `limit`: Items per page (default: 10)
  - `search`: Search term for email subject, recipient email, or recipient name
- **Authentication**: Required
- **Response**: 
  ```json
  {
    "activities": [
      {
        "id": 1,
        "trackingId": "550e8400-e29b-41d4-a716-446655440000",
        "emailSubject": "Meeting Tomorrow",
        "recipientEmail": "client@example.com",
        "recipientName": "Client Name",
        "sentDate": "2023-03-15T12:00:00.000Z",
        "lastActivity": "2023-03-15T14:30:00.000Z",
        "openCount": 2,
        "clickCount": 1,
        "status": "opened"
      }
    ],
    "stats": {
      "totalEmails": 150,
      "openedEmails": 102,
      "clickedEmails": 63
    },
    "pagination": {
      "total": 150,
      "pages": 15,
      "currentPage": 1,
      "limit": 10
    }
  }
  ```

#### Get Activity Events

- **URL**: `/activities/:activityId/events`
- **Method**: `GET`
- **Authentication**: Required
- **Response**: 
  ```json
  {
    "activity": {
      "id": 1,
      "trackingId": "550e8400-e29b-41d4-a716-446655440000",
      "emailSubject": "Meeting Tomorrow",
      "recipientEmail": "client@example.com",
      "recipientName": "Client Name",
      "sentDate": "2023-03-15T12:00:00.000Z"
    },
    "events": [
      {
        "id": 1,
        "eventType": "opened",
        "timestamp": "2023-03-15T13:00:00.000Z",
        "ipAddress": "192.168.1.1",
        "device": "iPhone",
        "location": "New York, USA"
      },
      {
        "id": 2,
        "eventType": "clicked",
        "timestamp": "2023-03-15T13:05:00.000Z",
        "ipAddress": "192.168.1.1",
        "device": "iPhone",
        "location": "New York, USA",
        "linkUrl": "https://example.com/meeting-details"
      }
    ]
  }
  ```

#### Export Activities

- **URL**: `/activities/export`
- **Method**: `GET`
- **Query Parameters**:
  - `format`: Export format (csv, xlsx, pdf)
  - `timeframe`: Time period (today, week, month, year, custom)
  - `startDate`: Start date for custom timeframe (YYYY-MM-DD)
  - `endDate`: End date for custom timeframe (YYYY-MM-DD)
  - `search`: Search term for filtering
- **Authentication**: Required
- **Response**: File download in the requested format

## Error Responses

All endpoints return standard error responses:

```json
{
  "success": false,
  "message": "Error message describing what went wrong",
  "error": "Error code or additional details (optional)"
}
```

Common HTTP status codes:
- `200 OK`: Request succeeded
- `201 Created`: Resource created successfully
- `400 Bad Request`: Invalid request parameters
- `401 Unauthorized`: Authentication required or failed
- `403 Forbidden`: Authenticated but not authorized
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server-side error

## Integration Examples

### Creating a Tracking Pixel and Adding to Email

```javascript
// Example frontend code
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

function wrapLinksWithTracking(html, trackingId) {
  // Replace links with tracking links
  return html.replace(
    /<a\s+(?:[^>]*?\s+)?href=(["'])(http[^"']+)\1/gi,
    `<a href="$1https://your-api-domain.com/api/email-tracker/link/${trackingId}?url=$2$1"`
  );
}
```

### Displaying Email Analytics Dashboard

```javascript
// Example frontend code
async function fetchEmailAnalytics() {
  const response = await fetch('https://your-api-domain.com/api/email-tracker/stats/overview?timeframe=month', {
    headers: {
      'Authorization': `Bearer ${userToken}`
    }
  });
  
  const data = await response.json();
  
  // Update dashboard with analytics data
  updateDashboard(data);
}

function updateDashboard(data) {
  document.getElementById('total-emails').textContent = data.totalEmails;
  document.getElementById('open-rate').textContent = `${data.openRate}%`;
  document.getElementById('click-rate').textContent = `${data.clickRate}%`;
  
  // Create charts for devices and locations
  createDeviceChart(data.topDevices);
  createLocationChart(data.topLocations);
}
``` 