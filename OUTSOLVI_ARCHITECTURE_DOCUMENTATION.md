# Outsolvi System Architecture Documentation

**Version:** 1.0
**Last Updated:** January 26, 2026
**System:** Lead Cascade - Email Analytics and Team Management Platform

---

## Table of Contents

1. [System Overview](#system-overview)
2. [High-Level Architecture](#high-level-architecture)
3. [Technology Stack](#technology-stack)
4. [Project Structure](#project-structure)
5. [Database Schema](#database-schema)
6. [API Architecture](#api-architecture)
7. [Authentication & Authorization](#authentication--authorization)
8. [Email Tracking System](#email-tracking-system)
9. [Deployment Architecture](#deployment-architecture)
10. [Data Flow Diagrams](#data-flow-diagrams)
11. [Security Features](#security-features)
12. [Environment Configuration](#environment-configuration)

---

## System Overview

**Outsolvi** (Lead Cascade) is a comprehensive email analytics and team management platform that enables users to:

- Track email opens and link clicks with invisible pixel tracking
- Manage teams and user roles (Admin, Manager, Member)
- Invite users to join teams
- View detailed analytics on email engagement
- Export data in multiple formats (CSV, XLSX, PDF)
- Secure authentication with email verification and password reset

### Core Features

1. **Email Tracking**
   - Tracking pixel for email opens
   - Link click tracking
   - Device and location detection
   - Engagement statistics

2. **Team Management**
   - Create and manage teams
   - Role-based access control (RBAC)
   - Invite system for team members

3. **Analytics Dashboard**
   - Email sent/opened/clicked metrics
   - Time-based filtering
   - Device distribution charts
   - Activity timeline

4. **User Management**
   - Secure registration with email verification
   - Password reset functionality
   - User profiles and settings

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                          USERS                                   │
│                    (Web Browsers)                                │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     │ HTTPS
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│                   FRONTEND (React SPA)                           │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Pages      │  │  Components  │  │   Redux      │          │
│  │  (Login,     │  │  (Sidebar,   │  │   Store      │          │
│  │  Dashboard,  │  │   Tables,    │  │              │          │
│  │  Teams, etc) │  │   Charts)    │  │              │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                   │
│  Deployment: app.outsolvi.com                                    │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     │ REST API (JSON)
                     │ JWT Authentication
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│                BACKEND (Node.js + Express)                       │
│  ┌──────────┬──────────┬──────────┬──────────┬──────────┐       │
│  │  Auth    │  Groups  │  Email   │  Users   │  Admin   │       │
│  │  Routes  │  Routes  │  Tracker │  Routes  │  Routes  │       │
│  └──────────┴──────────┴──────────┴──────────┴──────────┘       │
│                           │                                       │
│  ┌───────────────────────┴────────────────────┐                 │
│  │            Middleware Layer                 │                 │
│  │  - JWT Auth                                 │                 │
│  │  - CORS                                     │                 │
│  │  - File Management                          │                 │
│  └─────────────────────────────────────────────┘                 │
│                                                                   │
│  Deployment: app.outsolvi.com/api (Port 5000)                    │
└────────────────────┬───────────────────┬────────────────────────┘
                     │                   │
         ┌───────────┘                   └───────────┐
         ▼                                           ▼
┌──────────────────┐                        ┌────────────────┐
│  MySQL Database  │                        │  Resend API    │
│  (Aiven Cloud)   │                        │  (Email)       │
│                  │                        │                │
│  - users         │                        │ Transactional  │
│  - groups        │                        │ Emails:        │
│  - email_trackers│                        │ - Verification │
│  - email_events  │                        │ - Pwd Reset    │
│  - invites       │                        │ - Invitations  │
└──────────────────┘                        └────────────────┘
```

---

## Technology Stack

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| **React** | 18.2.0 | UI Framework |
| **Redux Toolkit** | 1.9.5 | State Management |
| **React Router** | 6.15.0 | Client-side Routing |
| **Material-UI** | 5.14.5 | Component Library |
| **Emotion** | 11.11.1 | CSS-in-JS Styling |
| **Framer Motion** | 12.5.0 | Animations |
| **Tailwind CSS** | 4.0.2 | Utility CSS |

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| **Node.js** | - | JavaScript Runtime |
| **Express** | 4.21.2 | Web Framework |
| **Sequelize** | 6.37.5 | ORM (Object-Relational Mapping) |
| **MySQL2** | 3.12.0 | Database Driver |
| **bcryptjs** | 2.4.3 | Password Hashing |
| **jsonwebtoken** | 9.0.2 | JWT Authentication |
| **Resend** | 4.0.1 | Email Service |
| **uuid** | 9.0.1 | Unique ID Generation |
| **geoip-lite** | 1.4.9 | IP Geolocation |
| **ua-parser-js** | 1.0.37 | User Agent Parsing |
| **ExcelJS** | 4.4.0 | Excel Export |
| **PDFKit** | 0.14.0 | PDF Generation |
| **csv-writer** | 1.6.0 | CSV Export |

### Infrastructure
| Service | Purpose |
|---------|---------|
| **AWS EC2** | Backend Hosting (Ubuntu) |
| **Aiven Cloud** | MySQL Database Hosting |
| **Resend** | Transactional Email Service |
| **GitHub** | Version Control |

---

## Project Structure

### Backend Structure (`backend-git/`)

```
backend-git/
├── Config/
│   └── db.js                    # Database connection config with SSL
├── Controllers/
│   ├── adminController.js       # Admin operations
│   └── emailTrackerController.js # Email tracking logic
├── Middleware/
│   ├── authMiddleware.js        # JWT authentication
│   ├── adminMiddleware.js       # Admin role verification
│   └── fileMiddleware.js        # File directory management
├── Models/
│   ├── User.js                  # User model with roles
│   ├── Group.js                 # Team/group model
│   ├── GroupMember.js           # Team membership
│   ├── EmailTracker.js          # Email tracking records
│   ├── EmailEvent.js            # Email open/click events
│   ├── EmailVerificationToken.js# Email verification tokens
│   ├── PasswordResetToken.js    # Password reset tokens
│   ├── Invite.js                # Team invitations
│   └── index.js                 # Model associations
├── Routes/
│   ├── authRoutes.js            # Registration, login, verification, password reset
│   ├── userRoutes.js            # User profile management
│   ├── groupRoutes.js           # Team management
│   ├── inviteRoutes.js          # Invite system
│   ├── emailTrackerRoutes.js    # Email tracking API
│   ├── emailInsightsRoutes.js   # Analytics endpoints
│   ├── activitiesRoutes.js      # Activity feed
│   ├── eventsRoutes.js          # Event logging
│   └── adminRoutes.js           # Admin operations
├── utils/
│   ├── sendEmail.js             # Resend email utility
│   └── emailTemplates.js        # Email HTML templates
├── scripts/
│   ├── create-admin-user.js     # Admin user creation
│   ├── add-test-teams.js        # Test data seeding
│   └── migrate.js               # Database migrations
├── public/
│   └── dashboard.html           # Admin dashboard
├── .env.development             # Development environment variables
├── .env.prodcution              # Production environment variables (typo preserved)
├── package.json                 # Node dependencies
└── server.js                    # Express app entry point
```

### Frontend Structure (`frontend-main/frontend-main/`)

```
frontend-main/frontend-main/
├── public/                      # Static assets
├── src/
│   ├── components/              # Reusable UI components
│   ├── pages/
│   │   ├── LoginPage.js         # Login screen
│   │   ├── SignupPage.js        # Registration screen
│   │   ├── HomePage.js          # Main dashboard
│   │   ├── Activities.js        # Email activity list
│   │   ├── EmailInsights.js     # Analytics dashboard
│   │   ├── TeamManagement.js    # Team management UI
│   │   ├── UserProfilePane.js   # User settings
│   │   ├── Sidebar.js           # Navigation sidebar
│   │   └── EmailVerificationPage.js # Email verification
│   ├── services/                # API service layer
│   ├── slices/                  # Redux slices
│   ├── store/
│   │   └── store.js             # Redux store configuration
│   ├── App.js                   # Main app component
│   └── index.js                 # React entry point
└── package.json                 # React dependencies
```

### Plugin Structure (`plugin-main/plugin-main/`)

```
plugin-main/plugin-main/
├── Config/
├── Middleware/
├── Models/
├── Routes/
├── utils/
│   └── sendEmail.js             # Separate email utility
├── server.js
└── package.json
```

---

## Database Schema

### Entity Relationship Diagram

```
┌─────────────────┐           ┌──────────────────┐
│     users       │           │     groups       │
├─────────────────┤           ├──────────────────┤
│ id (PK)         │◄─────────┐│ id (PK)          │
│ name            │          ││ name             │
│ email (UNIQUE)  │          ││ manager_name     │
│ password_hash   │          ││ manager_email    │
│ role            │          ││ owner_id (FK)    │◄───┐
│ is_verified     │          ││ status           │    │
│ address_line    │          │└──────────────────┘    │
│ city            │          │         │              │
│ state           │          │         │              │
│ country         │          │    ┌────▼────────────┐ │
│ zip_code        │          │    │  group_members  │ │
│ gender          │          │    ├─────────────────┤ │
│ last_login      │          │    │ id (PK)         │ │
│ created_at      │          │    │ group_id (FK)   │─┘
│ updated_at      │          │    │ user_id (FK)    │─┐
└─────────────────┘          │    │ role            │ │
         │                   │    │ joined_at       │ │
         │                   │    └─────────────────┘ │
         ├───────────────────┘                        │
         │                                            │
         │                                            │
    ┌────▼──────────────────┐                        │
    │  email_trackers       │                        │
    ├───────────────────────┤                        │
    │ id (PK)               │                        │
    │ userId (FK)           │◄───────────────────────┘
    │ trackingId (UUID)     │
    │ emailSubject          │
    │ recipientEmail        │
    │ recipientName         │
    │ sentFrom              │
    │ sentDate              │
    │ created_at            │
    │ updated_at            │
    └───────────────────────┘
               │
               │
         ┌─────▼────────────┐
         │  email_events    │
         ├──────────────────┤
         │ id (PK)          │
         │ trackerId (FK)   │
         │ type             │ (opened/clicked)
         │ ip               │
         │ userAgent        │
         │ location         │
         │ device           │
         │ linkUrl          │
         │ createdAt        │
         └──────────────────┘

┌────────────────────────────┐     ┌───────────────────────────┐
│ email_verification_tokens  │     │ password_reset_tokens     │
├────────────────────────────┤     ├───────────────────────────┤
│ id (PK)                    │     │ id (PK)                   │
│ user_id (FK) ──────────────┼────►│ user_id (FK)              │
│ token (UNIQUE)             │     │ token (UNIQUE)            │
│ expires_at                 │     │ expires_at                │
│ used                       │     │ used                      │
│ created_at                 │     │ created_at                │
│ updated_at                 │     │ updated_at                │
└────────────────────────────┘     └───────────────────────────┘

┌─────────────────┐
│    invites      │
├─────────────────┤
│ id (PK)         │
│ group_id (FK)   │───► groups.id
│ inviter_id (FK) │───► users.id
│ invitee_email   │
│ role            │
│ token (UNIQUE)  │
│ status          │
│ expires_at      │
│ created_at      │
│ updated_at      │
└─────────────────┘
```

### Table Descriptions

#### `users`
Stores all user accounts with authentication and profile information.

**Key Fields:**
- `role`: ENUM('admin', 'manager', 'member') - Controls access permissions
- `is_verified`: Boolean - Email verification status
- `password_hash`: bcrypt hashed password (10 rounds)

#### `groups`
Teams/workspaces that users can create and join.

**Key Fields:**
- `owner_id`: Creator of the group
- `status`: ENUM('active', 'inactive') - Group status
- `manager_name`, `manager_email`: Group manager info

#### `group_members`
Junction table linking users to groups with roles.

**Roles:** 'admin', 'manager', 'member'

#### `email_trackers`
Records of emails sent with tracking enabled.

**Key Fields:**
- `trackingId`: UUID v4 - unique identifier for tracking pixel/links
- `userId`: Owner of the tracking record

#### `email_events`
Individual tracking events (opens, clicks).

**Event Types:**
- `opened`: Email opened (tracked via 1x1 pixel)
- `clicked`: Link clicked (tracked via redirect)

**Metadata:**
- `ip`: IP address (IPv4/IPv6)
- `location`: City, Country from GeoIP
- `device`: Browser and OS from User-Agent

#### `email_verification_tokens`
One-time tokens for email verification.

**Security:**
- 64-byte random hex token
- 1-hour expiration
- Single-use (marked as `used`)

#### `password_reset_tokens`
One-time tokens for password reset.

**Security:**
- 64-byte random hex token
- 1-hour expiration
- Single-use (marked as `used`)

#### `invites`
Pending team invitations.

**Statuses:** 'pending', 'accepted', 'expired'

---

## API Architecture

### Base URL
- **Production:** `https://app.outsolvi.com/api`
- **Development:** `http://localhost:5000/api`

### Authentication
All protected routes require JWT token in header:
```
Authorization: Bearer <JWT_TOKEN>
```

### API Endpoints

#### Authentication Routes (`/api/auth`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/register` | No | Create new user account |
| POST | `/login` | No | Login and get JWT token |
| GET | `/verify-email/:token` | No | Verify email address |
| POST | `/resend-verification` | No | Resend verification email |
| POST | `/forgot-password` | No | Request password reset |
| POST | `/reset-password` | No | Reset password with token |
| GET | `/profile` | Yes | Get current user profile |

**Registration Flow:**
```
1. POST /register
   ↓
2. User created with is_verified=false
   ↓
3. Email verification token generated (crypto.randomBytes(64))
   ↓
4. Verification email sent via Resend
   ↓
5. User clicks link: GET /verify-email/:token
   ↓
6. Account verified, user can login
```

**Password Reset Flow:**
```
1. POST /forgot-password {email}
   ↓
2. Password reset token generated
   ↓
3. Reset email sent with link to frontend
   ↓
4. User submits new password: POST /reset-password {token, password}
   ↓
5. Password hashed and updated, token marked as used
```

#### User Routes (`/api/users`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | Yes | Get all users (admin only) |
| GET | `/:id` | Yes | Get specific user |
| PUT | `/:id` | Yes | Update user profile |
| DELETE | `/:id` | Yes | Delete user |

#### Group Routes (`/api/groups`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/` | Yes | Create new group |
| GET | `/` | Yes | Get user's groups |
| GET | `/list` | Yes (Admin) | Get all groups (admin) |
| DELETE | `/:id` | Yes | Delete group (owner only) |

**Group Creation:**
- Owner automatically becomes admin member
- Creates group + group_member entry

#### Invite Routes (`/api/invite`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/` | Yes | Send team invitation |
| GET | `/accept/:token` | No | Accept invitation |
| GET | `/pending` | Yes | Get pending invites |

#### Email Tracker Routes (`/api/email-tracker`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/` | Yes | Create email tracker |
| GET | `/` | Yes | Get user's trackers (paginated) |
| GET | `/:id` | Yes | Get specific tracker with events |
| GET | `/pixel/:trackingId` | No | Track email open (returns 1x1 GIF) |
| GET | `/link/:trackingId?url=...` | No | Track link click (redirects) |
| GET | `/stats` | Yes | Get tracking statistics |
| GET | `/device-distribution` | Yes | Get device breakdown |
| GET | `/export` | Yes | Export data (CSV/XLSX/PDF) |

**Tracking Pixel Usage:**
```html
<img src="https://app.outsolvi.com/api/email-tracker/pixel/{trackingId}"
     width="1" height="1" style="display:none" />
```

**Tracked Link Usage:**
```html
<a href="https://app.outsolvi.com/api/email-tracker/link/{trackingId}?url=https://example.com">
  Click Here
</a>
```

#### Email Insights Routes (`/api/email-insights`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/summary` | Yes | Overall email statistics |
| GET | `/timeline` | Yes | Activity timeline |
| GET | `/top-recipients` | Yes | Most engaged recipients |

#### Activities Routes (`/api/activities`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | Yes | Get recent activities |
| GET | `/:id` | Yes | Get activity details |

#### Admin Routes (`/api/admin`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/users` | Admin | List all users |
| PUT | `/users/:id/role` | Admin | Change user role |
| DELETE | `/users/:id` | Admin | Delete user |
| GET | `/stats` | Admin | System statistics |

---

## Authentication & Authorization

### JWT Token Structure

**Payload:**
```javascript
{
  id: user.id,
  email: user.email,
  iat: 1706284800,  // Issued at
  exp: 1706288400   // Expires in 1 hour
}
```

**Secret:** Stored in `process.env.JWT_SECRET`

### Middleware Chain

```javascript
// authMiddleware.js
const jwt = require("jsonwebtoken");
const User = require("../Models/User");

module.exports = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id);

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = user; // Attach user to request
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
};
```

### Role-Based Access Control

**Roles:**
1. **Admin** - Full system access
2. **Manager** - Team management, view all team data
3. **Member** - View own data only

**Implementation:**
```javascript
// adminMiddleware.js
module.exports = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: "Forbidden" });
  }
  next();
};
```

---

## Email Tracking System

### Architecture

```
┌──────────────────┐
│   Email Client   │
│  (Gmail, Outlook)│
└────────┬─────────┘
         │
         │ Email with tracking pixel
         ▼
┌──────────────────┐
│  User Opens      │
│  Email           │
└────────┬─────────┘
         │
         │ HTTP GET /api/email-tracker/pixel/{trackingId}
         ▼
┌──────────────────────────────────────┐
│  Backend Email Tracker Controller    │
├──────────────────────────────────────┤
│ 1. Find EmailTracker by trackingId   │
│ 2. Extract IP, User-Agent from req   │
│ 3. Get location via geoip-lite       │
│ 4. Parse device via ua-parser-js     │
│ 5. Create EmailEvent (type: opened)  │
│ 6. Return 1x1 transparent GIF        │
└──────────────────────────────────────┘
         │
         ▼
┌──────────────────┐
│   email_events   │
│   (Database)     │
└──────────────────┘
```

### Tracking Pixel Implementation

**1x1 Transparent GIF:**
```javascript
const transparentGif = Buffer.from(
  'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
  'base64'
);

res.writeHead(200, {
  'Content-Type': 'image/gif',
  'Content-Length': transparentGif.length,
  'Cache-Control': 'no-store, no-cache, must-revalidate',
  'Pragma': 'no-cache',
  'Expires': '0'
});
res.end(transparentGif);
```

### Data Captured

**From IP Address (via geoip-lite):**
- City
- Country
- Coordinates (lat/long)

**From User-Agent (via ua-parser-js):**
- Browser (Chrome, Firefox, Safari, etc.)
- Operating System (Windows, macOS, iOS, Android)
- Device Type (Desktop, Mobile, Tablet)

**Example Event Record:**
```json
{
  "id": 1234,
  "trackerId": 5678,
  "type": "opened",
  "ip": "203.0.113.45",
  "location": "New York, US",
  "device": "Chrome on Windows",
  "timestamp": "2026-01-26T10:30:00Z"
}
```

### Link Tracking

**Redirect Flow:**
```
1. User clicks tracked link
   ↓
2. GET /api/email-tracker/link/{trackingId}?url=https://example.com
   ↓
3. Backend creates EmailEvent (type: clicked)
   ↓
4. res.redirect(url) → User lands on original destination
```

---

## Deployment Architecture

### Production Environment (AWS EC2)

```
┌─────────────────────────────────────────────────────────────┐
│                      AWS EC2 Instance                        │
│                      Ubuntu 20.04 LTS                        │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌───────────────────────────────────────────────────┐      │
│  │  Frontend (React Build)                            │      │
│  │  Served by: Nginx or Express Static                │      │
│  │  Location: /var/www/html or backend's public/      │      │
│  └───────────────────────────────────────────────────┘      │
│                                                              │
│  ┌───────────────────────────────────────────────────┐      │
│  │  Backend (Node.js/Express)                         │      │
│  │  Location: /var/www/BACKEND                        │      │
│  │  Process: nohup node server.js &                   │      │
│  │  Environment: NODE_ENV=development                 │      │
│  │  Port: 5000                                        │      │
│  └───────────────────────────────────────────────────┘      │
│                                                              │
└────────────────────┬───────────────────┬───────────────────┘
                     │                   │
         ┌───────────┘                   └─────────────┐
         ▼                                             ▼
┌──────────────────────┐                    ┌──────────────────┐
│  Aiven MySQL Cloud   │                    │   Resend API     │
│                      │                    │                  │
│  Host: mysql-38ec... │                    │  API Key: re_... │
│  Port: 14646         │                    │  From: onboard...│
│  Database: dev2      │                    │                  │
│  SSL: Required       │                    └──────────────────┘
│  CA Cert: ca.pem     │
└──────────────────────┘
```

### Domain Configuration

| Domain | Purpose | Points To |
|--------|---------|-----------|
| `app.outsolvi.com` | Frontend & Backend | EC2 Public IP |
| `adminpanel.outsolvi.com` | Admin Dashboard | EC2 Public IP (different route) |

### Process Management

**Backend Start Command:**
```bash
cd /var/www/BACKEND
NODE_ENV=development nohup node server.js > backend.log 2>&1 &
```

**Check Running Process:**
```bash
ps aux | grep node
```

**Kill Backend:**
```bash
pkill -f "node server.js"
```

### File Locations on EC2

| Path | Description |
|------|-------------|
| `/var/www/BACKEND` | Main backend code |
| `/var/www/BACKEND/.env.development` | Environment variables |
| `/var/www/BACKEND/backend.log` | Server logs |
| `/var/www/BACKEND_backup_*.tar.gz` | Backup archives |

---

## Data Flow Diagrams

### User Registration Flow

```
┌──────────┐     POST /register              ┌──────────┐
│ Frontend │────────────────────────────────►│ Backend  │
└──────────┘     {name, email, password}     └────┬─────┘
                                                   │
                                                   │ 1. Hash password (bcrypt)
                                                   │ 2. Create user (is_verified=false)
                                                   │ 3. Generate token (64-byte hex)
                                                   │ 4. Store in email_verification_tokens
                                                   ▼
                                            ┌────────────┐
                                            │  Resend    │
                                            │  API       │
                                            └─────┬──────┘
                                                  │
                                                  │ Email sent
                                                  ▼
                                            ┌──────────┐
                                            │   User   │
                                            │  Inbox   │
                                            └─────┬────┘
                                                  │
                                                  │ Click verification link
                                                  ▼
┌──────────┐     GET /verify-email/:token   ┌──────────┐
│ Frontend │◄────────────────────────────────┤ Backend  │
└──────────┘                                 └────┬─────┘
                                                  │
                                                  │ 1. Find token
                                                  │ 2. Check expiry
                                                  │ 3. Set is_verified=true
                                                  │ 4. Mark token as used
                                                  ▼
                                            ┌──────────┐
                                            │ Database │
                                            │ Updated  │
                                            └──────────┘
```

### Email Tracking Data Flow

```
┌──────────┐     POST /email-tracker         ┌──────────┐
│ Frontend │────────────────────────────────►│ Backend  │
└──────────┘     {subject, recipientEmail}   └────┬─────┘
                                                   │
                                                   │ 1. Generate UUID trackingId
                                                   │ 2. Create EmailTracker record
                                                   │ 3. Return tracking pixel URL
                                                   ▼
┌──────────┐                                 ┌──────────┐
│ Frontend │◄────────────────────────────────┤ Backend  │
└────┬─────┘     {trackingPixelUrl}          └──────────┘
     │
     │ User copies tracking pixel into email
     │
     ▼
┌──────────────────┐
│  Email Composed  │
│  with            │
│  <img src="...   │
│   /pixel/UUID"/> │
└────┬─────────────┘
     │
     │ Email sent to recipient
     ▼
┌──────────────────┐
│  Recipient Opens │
│  Email           │
└────┬─────────────┘
     │
     │ Browser loads tracking pixel
     ▼
┌──────────┐     GET /pixel/:trackingId      ┌──────────┐
│ Email    │────────────────────────────────►│ Backend  │
│ Client   │                                  └────┬─────┘
└──────────┘                                       │
                                                   │ 1. Find EmailTracker
                                                   │ 2. Extract IP, User-Agent
                                                   │ 3. Get geo location
                                                   │ 4. Parse device info
                                                   │ 5. Create EmailEvent (opened)
                                                   │ 6. Return 1x1 GIF
                                                   ▼
                                            ┌──────────┐
                                            │ Database │
                                            │ Event    │
                                            │ Stored   │
                                            └──────────┘
```

### Team Management Flow

```
┌──────────┐     POST /groups                ┌──────────┐
│ Frontend │────────────────────────────────►│ Backend  │
│ (Admin)  │     {name, manager_name, ...}   └────┬─────┘
└──────────┘                                      │
                                                  │ 1. Verify JWT (authMiddleware)
                                                  │ 2. Create Group record
                                                  │ 3. Add creator as admin member
                                                  │ 4. Return group details
                                                  ▼
                                            ┌──────────┐
                                            │ Database │
                                            │ - groups │
                                            │ - group_ │
                                            │   members│
                                            └──────────┘
                                                  │
┌──────────┐     POST /invite                    │
│ Frontend │────────────────────────────────┐    │
│ (Admin)  │     {groupId, email, role}     │    │
└──────────┘                                 ▼    ▼
                                         ┌──────────┐
                                         │ Backend  │
                                         └────┬─────┘
                                              │
                                              │ 1. Create Invite record
                                              │ 2. Generate invite token
                                              │ 3. Send email via Resend
                                              ▼
                                         ┌──────────┐
                                         │  Invitee │
                                         │  Email   │
                                         └────┬─────┘
                                              │
                                              │ Click accept link
                                              ▼
┌──────────┐     GET /invite/accept/:token   ┌──────────┐
│ Frontend │◄────────────────────────────────┤ Backend  │
└──────────┘                                  └────┬─────┘
                                                   │
                                                   │ 1. Verify token
                                                   │ 2. Create user if needed
                                                   │ 3. Add to group_members
                                                   │ 4. Mark invite accepted
                                                   ▼
                                            ┌──────────┐
                                            │ Database │
                                            │ Updated  │
                                            └──────────┘
```

---

## Security Features

### 1. Password Security
- **Hashing:** bcrypt with 10 rounds
- **Strength:** Minimum 6 characters (should be increased to 8+)
- **Storage:** Only hashed passwords stored, never plaintext

### 2. Token Security
- **JWT Secret:** Stored in environment variable
- **Token Expiry:** 1 hour
- **Verification Tokens:** 64-byte random hex, single-use, 1-hour expiry
- **Password Reset Tokens:** 64-byte random hex, single-use, 1-hour expiry

### 3. Database Security
- **SSL/TLS:** Required for Aiven MySQL connection
- **CA Certificate:** Validated with ca.pem
- **Connection Pooling:** Max 5 connections to prevent exhaustion
- **Parameterized Queries:** Sequelize ORM prevents SQL injection

### 4. API Security
- **CORS:** Enabled for specific origins
- **JWT Authentication:** Required for protected routes
- **Role-Based Authorization:** Admin, Manager, Member roles
- **Input Validation:** Email format, required fields

### 5. Email Security
- **From Address:** onboarding@outsolvi.com (verified domain)
- **Rate Limiting:** Should be implemented (not currently in code)
- **SPF/DKIM:** Handled by Resend

### 6. Sensitive Data
- **Environment Variables:** Stored in .env files (not in Git)
- **.gitignore:** Should include .env files
- **API Keys:** Never hardcoded, always from process.env

### Security Recommendations

1. Increase password minimum length to 8-12 characters
2. Implement rate limiting on authentication endpoints
3. Add CAPTCHA to registration/login
4. Implement refresh tokens for JWT
5. Add 2FA (Two-Factor Authentication)
6. Sanitize all user inputs
7. Add helmet.js for HTTP headers security
8. Implement CSRF protection
9. Regular security audits
10. Monitor for SQL injection attempts

---

## Environment Configuration

### Development Environment (`.env.development`)

```bash
NODE_ENV=development
PORT=5000
DB_HOST=mysql-38ec5c79-sears4059-8933.i.aivencloud.com
DB_USER=avnadmin
DB_PASS=AVNS_8H0i5_Dk-PU2fIRoX8E
DB_NAME=cascade
DB_DIALECT=mysql
JWT_SECRET=dev_secret_key
RESEND_API_KEY=re_8xFWPw2c_HJigpwpBRBxbAC5mfke2wikh
RESEND_FROM_EMAIL=onboarding@outsolvi.com
BASE_URL=https://f020-152-59-100-47.ngrok-free.app
FRONTEND_URL=http://localhost:3000
SSL_CA_FILE=C:\Users\mjangid\Downloads\ca.pem
```

### Production Environment (`.env.prodcution`)

```bash
NODE_ENV=production
PORT=5000
DB_HOST=mysql-38ec5c79-sears4059-8933.i.aivencloud.com
DB_USER=avnadmin
DB_PASS=AVNS_8H0i5_Dk-PU2fIRoX8E
DB_NAME=cascade
DB_DIALECT=mysql
JWT_SECRET=dev_secret_key  # CHANGE IN PRODUCTION!
RESEND_API_KEY=re_8xFWPw2c_HJigpwpBRBxbAC5mfke2wikh
RESEND_FROM_EMAIL=onboarding@outsolvi.com
BASE_URL=https://app.outsolvi.com
FRONTEND_URL=https://app.outsolvi.com
```

### Environment Variable Descriptions

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Runtime environment | production, development |
| `PORT` | Server port | 5000 |
| `DB_HOST` | MySQL host | mysql-38ec5c79... |
| `DB_USER` | Database username | avnadmin |
| `DB_PASS` | Database password | AVNS_... |
| `DB_NAME` | Database name | cascade |
| `DB_DIALECT` | Database type | mysql |
| `JWT_SECRET` | Secret for JWT signing | Random string |
| `RESEND_API_KEY` | Resend API key | re_... |
| `RESEND_FROM_EMAIL` | Sender email | onboarding@outsolvi.com |
| `BASE_URL` | Backend base URL | https://app.outsolvi.com |
| `FRONTEND_URL` | Frontend URL | https://app.outsolvi.com |
| `SSL_CA_FILE` | MySQL CA certificate path | /path/to/ca.pem |

---

## Appendix

### A. Git Repository Structure

```
GitHub Repository: outsolvidev-sys/backend
├── main branch
│   └── Latest working code (as of Jan 26, 2026)
└── Tags
    └── resend-forgot-password-jan26
        (Working version with Resend email integration)
```

### B. Backup Locations

**On EC2:**
- `/var/www/BACKEND_backup_20260126_073255.tar.gz`

**On Local:**
- `c:\Users\Yashal\Downloads\Outsolvi\GitHub Jan242026\backend-WORKING-Jan26-2026-ResendForgotPassword\`

### C. Key Commit Messages

- "Add forgot password feature with Resend email integration" (Jan 26, 2026)
- Commit hash: `b9d5655`

### D. Known Issues & Technical Debt

1. **Filename Typo:** `.env.prodcution` should be `.env.production`
2. **Hardcoded Database Config:** db.js has hardcoded credentials (should use env vars)
3. **JWT Secret:** Same secret used in dev and production (should be different)
4. **CA Certificate Path:** Hardcoded Windows path in db.js
5. **No Rate Limiting:** Authentication endpoints vulnerable to brute force
6. **Weak Password Policy:** Minimum 6 characters (should be 8-12)
7. **No Input Sanitization:** XSS vulnerability potential
8. **Mixed Database:** Code references both MySQL and Mongoose (cleanup needed)

### E. Future Enhancements

1. Implement MixPanel analytics (plan file exists)
2. Add Redis for session management
3. Implement WebSockets for real-time notifications
4. Add comprehensive logging (Winston/Morgan)
5. Set up CI/CD pipeline
6. Add automated testing (Jest, Supertest)
7. Implement API versioning (/api/v1/)
8. Add API documentation (Swagger/OpenAPI)
9. Optimize database queries with indexes
10. Implement caching strategy

---

## Contact & Support

**System Maintained By:** Outsolvi Development Team
**GitHub:** https://github.com/outsolvidev-sys
**Production URL:** https://app.outsolvi.com

---

**Document Version:** 1.0
**Last Updated:** January 26, 2026
**Next Review:** March 2026
