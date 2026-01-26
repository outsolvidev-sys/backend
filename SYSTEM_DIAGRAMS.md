# Outsolvi System Diagrams

This document contains visual diagrams that complement the main architecture documentation. These diagrams use Mermaid syntax and can be rendered in GitHub, VS Code with Mermaid extension, or online at mermaid.live.

---

## Table of Contents

1. [System Architecture Diagram](#system-architecture-diagram)
2. [Database Entity Relationship Diagram](#database-entity-relationship-diagram)
3. [Authentication Flow](#authentication-flow)
4. [Email Tracking Flow](#email-tracking-flow)
5. [API Request Flow](#api-request-flow)
6. [Team Management Flow](#team-management-flow)
7. [Deployment Architecture](#deployment-architecture)

---

## System Architecture Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        Browser[Web Browser]
    end

    subgraph "Frontend - React SPA"
        LoginPage[Login Page]
        Dashboard[Dashboard]
        EmailInsights[Email Insights]
        Teams[Team Management]
        Redux[Redux Store]
    end

    subgraph "Backend - Node.js/Express"
        API[Express Server :5000]
        Auth[Auth Middleware]
        Routes[Route Handlers]
        Controllers[Controllers]
        Models[Sequelize Models]
    end

    subgraph "External Services"
        Resend[Resend Email API]
        GeoIP[GeoIP Database]
    end

    subgraph "Data Layer"
        MySQL[(MySQL Database<br/>Aiven Cloud)]
    end

    Browser -->|HTTPS| LoginPage
    Browser -->|HTTPS| Dashboard
    Browser -->|HTTPS| EmailInsights
    Browser -->|HTTPS| Teams

    LoginPage -->|Redux Actions| Redux
    Dashboard -->|Redux Actions| Redux
    EmailInsights -->|Redux Actions| Redux
    Teams -->|Redux Actions| Redux

    Redux -->|REST API + JWT| API

    API --> Auth
    Auth --> Routes
    Routes --> Controllers
    Controllers --> Models
    Controllers --> Resend
    Controllers --> GeoIP
    Models --> MySQL

    MySQL -->|SSL/TLS| Models
```

---

## Database Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ GROUPS : owns
    USERS ||--o{ GROUP_MEMBERS : "belongs to"
    USERS ||--o{ EMAIL_TRACKERS : creates
    USERS ||--o{ INVITES : "sends/receives"
    USERS ||--o{ EMAIL_VERIFICATION_TOKENS : has
    USERS ||--o{ PASSWORD_RESET_TOKENS : has

    GROUPS ||--o{ GROUP_MEMBERS : contains
    GROUPS ||--o{ INVITES : "has invitations"

    EMAIL_TRACKERS ||--o{ EMAIL_EVENTS : generates

    USERS {
        int id PK
        string name
        string email UK
        string password_hash
        enum role
        boolean is_verified
        string address_line
        string city
        string state
        string country
        string zip_code
        string gender
        datetime last_login
        datetime created_at
        datetime updated_at
    }

    GROUPS {
        int id PK
        string name
        string manager_name
        string manager_email
        int owner_id FK
        enum status
        datetime created_at
        datetime updated_at
    }

    GROUP_MEMBERS {
        int id PK
        int group_id FK
        int user_id FK
        enum role
        datetime joined_at
    }

    EMAIL_TRACKERS {
        int id PK
        int userId FK
        uuid trackingId UK
        string emailSubject
        string recipientEmail
        string recipientName
        string sentFrom
        datetime sentDate
        datetime created_at
        datetime updated_at
    }

    EMAIL_EVENTS {
        int id PK
        int trackerId FK
        enum type
        string ip
        string userAgent
        string location
        string device
        string linkUrl
        datetime createdAt
    }

    INVITES {
        int id PK
        int group_id FK
        int inviter_id FK
        string invitee_email
        enum role
        string token UK
        enum status
        datetime expires_at
        datetime created_at
        datetime updated_at
    }

    EMAIL_VERIFICATION_TOKENS {
        int id PK
        int user_id FK
        string token UK
        datetime expires_at
        boolean used
        datetime created_at
        datetime updated_at
    }

    PASSWORD_RESET_TOKENS {
        int id PK
        int user_id FK
        string token UK
        datetime expires_at
        boolean used
        datetime created_at
        datetime updated_at
    }
```

---

## Authentication Flow

### User Registration & Email Verification

```mermaid
sequenceDiagram
    actor User
    participant Frontend
    participant Backend
    participant Database
    participant Resend
    participant Email

    User->>Frontend: Fill registration form
    Frontend->>Backend: POST /api/auth/register<br/>{name, email, password}

    Backend->>Backend: Hash password (bcrypt)
    Backend->>Database: Create user (is_verified=false)
    Database-->>Backend: User created

    Backend->>Backend: Generate 64-byte token
    Backend->>Database: Store EmailVerificationToken
    Database-->>Backend: Token stored

    Backend->>Resend: Send verification email
    Resend->>Email: Email delivered
    Backend-->>Frontend: 201 Created
    Frontend-->>User: Check your email

    Email->>User: Click verification link
    User->>Frontend: GET /verify-email/:token
    Frontend->>Backend: GET /api/auth/verify-email/:token

    Backend->>Database: Find token & check expiry
    Database-->>Backend: Token valid

    Backend->>Database: Set is_verified=true
    Backend->>Database: Mark token as used
    Database-->>Backend: Updated

    Backend-->>Frontend: 200 OK
    Frontend-->>User: Email verified! Login now
```

### Login Flow

```mermaid
sequenceDiagram
    actor User
    participant Frontend
    participant Backend
    participant Database

    User->>Frontend: Enter credentials
    Frontend->>Backend: POST /api/auth/login<br/>{email, password}

    Backend->>Database: Find user by email
    Database-->>Backend: User record

    Backend->>Backend: Check is_verified
    alt Not Verified
        Backend-->>Frontend: 401 Email not verified
        Frontend-->>User: Please verify email
    else Verified
        Backend->>Backend: bcrypt.compare(password, hash)
        alt Invalid Password
            Backend-->>Frontend: 400 Invalid credentials
            Frontend-->>User: Wrong password
        else Valid Password
            Backend->>Backend: jwt.sign({id, email})
            Backend->>Database: Update last_login
            Database-->>Backend: Updated
            Backend-->>Frontend: 200 OK<br/>{token, user}
            Frontend->>Frontend: Store token in localStorage
            Frontend-->>User: Redirect to dashboard
        end
    end
```

### Password Reset Flow

```mermaid
sequenceDiagram
    actor User
    participant Frontend
    participant Backend
    participant Database
    participant Resend
    participant Email

    User->>Frontend: Click "Forgot Password"
    Frontend->>Backend: POST /api/auth/forgot-password<br/>{email}

    Backend->>Database: Find user by email
    Database-->>Backend: User found (or not)

    Note over Backend: Security: Always return success<br/>even if user not found

    alt User Exists
        Backend->>Database: Invalidate old reset tokens
        Database-->>Backend: Updated

        Backend->>Backend: Generate 64-byte token
        Backend->>Database: Store PasswordResetToken
        Database-->>Backend: Stored

        Backend->>Resend: Send reset email<br/>Link: FRONTEND_URL/reset-password?token=...
        Resend->>Email: Email delivered
    end

    Backend-->>Frontend: 200 OK (generic message)
    Frontend-->>User: Check email for reset link

    Email->>User: Click reset link
    User->>Frontend: Navigate to reset page
    User->>Frontend: Enter new password
    Frontend->>Backend: POST /api/auth/reset-password<br/>{token, password}

    Backend->>Database: Find valid token (not expired, not used)
    Database-->>Backend: Token found

    Backend->>Backend: Hash new password
    Backend->>Database: Update user.password_hash
    Backend->>Database: Mark token as used
    Database-->>Backend: Updated

    Backend-->>Frontend: 200 Password reset successful
    Frontend-->>User: Login with new password
```

---

## Email Tracking Flow

### Creating Email Tracker

```mermaid
sequenceDiagram
    actor User
    participant Frontend
    participant Backend
    participant Database

    User->>Frontend: Create email tracker
    Frontend->>Backend: POST /api/email-tracker<br/>{subject, recipientEmail, recipientName}

    Backend->>Backend: Generate UUID trackingId
    Backend->>Database: Create EmailTracker record
    Database-->>Backend: Tracker created

    Backend-->>Frontend: 201 Created<br/>{trackingId, trackingPixelUrl}
    Frontend-->>User: Copy pixel code

    Note over User: User embeds pixel in email:<br/>&lt;img src="trackingPixelUrl" width="1" height="1"/&gt;
```

### Email Open Tracking

```mermaid
sequenceDiagram
    actor Recipient
    participant EmailClient as Email Client<br/>(Gmail/Outlook)
    participant Backend
    participant GeoIP
    participant UAParser as User Agent Parser
    participant Database

    Recipient->>EmailClient: Open email
    EmailClient->>EmailClient: Parse HTML
    EmailClient->>Backend: GET /api/email-tracker/pixel/:trackingId

    Backend->>Database: Find EmailTracker by trackingId
    Database-->>Backend: Tracker found

    Backend->>Backend: Extract IP from request
    Backend->>Backend: Extract User-Agent from headers

    Backend->>GeoIP: Lookup IP address
    GeoIP-->>Backend: Location (City, Country)

    Backend->>UAParser: Parse User-Agent
    UAParser-->>Backend: Browser & OS info

    Backend->>Database: Create EmailEvent<br/>{type: 'opened', location, device}
    Database-->>Backend: Event stored

    Backend->>Backend: Generate 1x1 transparent GIF
    Backend-->>EmailClient: 200 OK<br/>Content-Type: image/gif<br/>Cache-Control: no-cache

    Note over EmailClient: GIF rendered (invisible to user)
```

### Link Click Tracking

```mermaid
sequenceDiagram
    actor Recipient
    participant EmailClient
    participant Backend
    participant Database
    participant Destination

    Recipient->>EmailClient: Click tracked link
    EmailClient->>Backend: GET /api/email-tracker/link/:trackingId?url=https://example.com

    Backend->>Database: Find EmailTracker
    Database-->>Backend: Tracker found

    Backend->>Backend: Extract IP, User-Agent
    Backend->>Backend: Get location & device info

    Backend->>Database: Create EmailEvent<br/>{type: 'clicked', linkUrl}
    Database-->>Backend: Event stored

    Backend-->>EmailClient: 302 Redirect<br/>Location: https://example.com
    EmailClient->>Destination: Navigate to original URL
```

---

## API Request Flow

### Protected API Request

```mermaid
flowchart LR
    A[Client Request] -->|Include JWT| B{CORS Check}
    B -->|Allowed Origin| C[Express App]
    B -->|Not Allowed| X1[403 Forbidden]

    C --> D{Route Exists?}
    D -->|Yes| E[authMiddleware]
    D -->|No| X2[404 Not Found]

    E --> F{Valid JWT?}
    F -->|Yes| G{User Exists?}
    F -->|No| X3[401 Invalid Token]

    G -->|Yes| H{Admin Route?}
    G -->|No| X4[401 User Not Found]

    H -->|Yes| I{Is Admin?}
    H -->|No| J[Route Handler]

    I -->|Yes| J
    I -->|No| X5[403 Forbidden]

    J --> K[Controller Logic]
    K --> L[(Database)]
    L --> M[Response]
    M --> N[Client Receives Data]
```

### Email Insights Request Example

```mermaid
sequenceDiagram
    participant Client
    participant Express
    participant Auth as authMiddleware
    participant Controller
    participant Model as EmailTracker/EmailEvent
    participant DB as MySQL

    Client->>Express: GET /api/email-insights/summary<br/>Authorization: Bearer <JWT>
    Express->>Auth: Verify JWT
    Auth->>Auth: jwt.verify(token)
    Auth->>DB: Find user by decoded.id
    DB-->>Auth: User record
    Auth->>Auth: Attach req.user
    Auth->>Controller: next()

    Controller->>Model: EmailTracker.find({userId: req.user.id})
    Model->>DB: SELECT * FROM email_trackers WHERE...
    DB-->>Model: Tracker records
    Model-->>Controller: Trackers array

    Controller->>Model: EmailEvent.find({trackerId: {$in: ids}})
    Model->>DB: SELECT * FROM email_events WHERE...
    DB-->>Model: Event records
    Model-->>Controller: Events array

    Controller->>Controller: Calculate statistics
    Controller-->>Express: JSON response
    Express-->>Client: 200 OK<br/>{emailsSent, emailsOpened, linksClicked}
```

---

## Team Management Flow

### Creating a Team

```mermaid
sequenceDiagram
    actor Admin
    participant Frontend
    participant Backend
    participant Database

    Admin->>Frontend: Fill "Create Team" form
    Frontend->>Backend: POST /api/groups<br/>{name, manager_name, manager_email}

    Backend->>Backend: Verify JWT (authMiddleware)
    Backend->>Database: Create Group<br/>{owner_id: req.user.id}
    Database-->>Backend: Group created (id: 123)

    Backend->>Database: Create GroupMember<br/>{group_id: 123, user_id: owner_id, role: 'admin'}
    Database-->>Backend: Member added

    Backend-->>Frontend: 201 Created<br/>{group}
    Frontend-->>Admin: Team created successfully
```

### Inviting Team Members

```mermaid
sequenceDiagram
    actor Admin
    participant Frontend
    participant Backend
    participant Database
    participant Resend
    participant Invitee

    Admin->>Frontend: Invite user to team
    Frontend->>Backend: POST /api/invite<br/>{groupId, email, role}

    Backend->>Backend: Verify admin permissions
    Backend->>Database: Check if group exists
    Database-->>Backend: Group found

    Backend->>Backend: Generate invite token
    Backend->>Database: Create Invite<br/>{group_id, inviter_id, invitee_email, token, status: 'pending'}
    Database-->>Backend: Invite created

    Backend->>Resend: Send invitation email<br/>Link: FRONTEND_URL/invite/accept/:token
    Resend->>Invitee: Email delivered

    Backend-->>Frontend: 201 Invite sent
    Frontend-->>Admin: Invitation sent

    Note over Invitee: Clicks invitation link

    Invitee->>Frontend: GET /invite/accept/:token
    Frontend->>Backend: GET /api/invite/accept/:token

    Backend->>Database: Find invite by token
    Database-->>Backend: Invite found

    Backend->>Backend: Check if invite expired
    alt Expired
        Backend-->>Frontend: 400 Invite expired
    else Valid
        Backend->>Database: Check if user exists (by email)
        Database-->>Backend: User result

        alt User Exists
            Backend->>Database: Create GroupMember
        else New User
            Backend->>Database: Create User (is_verified=false)
            Backend->>Database: Create GroupMember
            Note over Backend: Trigger email verification
        end

        Database-->>Backend: Member added
        Backend->>Database: Update invite status='accepted'
        Database-->>Backend: Updated

        Backend-->>Frontend: 200 Invite accepted
        Frontend-->>Invitee: Welcome to the team!
    end
```

---

## Deployment Architecture

### AWS EC2 Production Environment

```mermaid
graph TB
    subgraph "Internet"
        Users[Users/Browsers]
    end

    subgraph "AWS EC2 Instance - Ubuntu 20.04"
        subgraph "Web Server"
            Nginx[Nginx / Express Static<br/>Port 80/443]
        end

        subgraph "Application Server"
            Node[Node.js Process<br/>server.js<br/>Port 5000]
            PM[Process: nohup node server.js &]
        end

        subgraph "File System"
            Backend[/var/www/BACKEND]
            Frontend[/var/www/html or public/]
            Env[.env.development]
            Logs[backend.log]
        end
    end

    subgraph "External Services"
        MySQL[(Aiven MySQL Cloud<br/>mysql-38ec5c79...<br/>Port 14646<br/>SSL Required)]
        Resend[Resend Email API<br/>re_8xFWPw2c...]
        GeoIP[GeoIP Database]
    end

    Users -->|HTTPS| Nginx
    Nginx --> Frontend
    Nginx -->|Proxy Pass| Node

    Node --> Backend
    Node --> Env
    Node --> Logs
    PM --> Node

    Node -->|SSL/TLS + CA Cert| MySQL
    Node -->|HTTPS API| Resend
    Node --> GeoIP
```

### Environment Configuration Flow

```mermaid
flowchart TD
    Start[Server Starts] --> LoadEnv[Load .env file based on NODE_ENV]
    LoadEnv --> Dev{NODE_ENV=?}

    Dev -->|development| DevEnv[.env.development]
    Dev -->|production| ProdEnv[.env.prodcution]

    DevEnv --> ParseEnv[Parse Environment Variables]
    ProdEnv --> ParseEnv

    ParseEnv --> DBConfig[Configure Database Connection]
    DBConfig --> SSLCheck{SSL_CA_FILE exists?}

    SSLCheck -->|Yes| LoadCA[Load CA Certificate]
    SSLCheck -->|No| SkipSSL[Skip SSL Config]

    LoadCA --> Connect[Connect to MySQL]
    SkipSSL --> Connect

    Connect --> Success{Connection Success?}
    Success -->|Yes| StartServer[Start Express Server on PORT]
    Success -->|No| Exit[Exit Process with Error]

    StartServer --> Listen[Listen for Requests]
```

---

## Data Export Flow

```mermaid
sequenceDiagram
    actor User
    participant Frontend
    participant Backend
    participant Database
    participant FileSystem
    participant ExportLib as Excel/PDF/CSV Library

    User->>Frontend: Click "Export Data"
    Frontend->>Frontend: Select format (CSV/XLSX/PDF)
    Frontend->>Backend: GET /api/email-tracker/export?format=xlsx

    Backend->>Backend: Verify JWT
    Backend->>Database: Fetch email trackers for user
    Database-->>Backend: Trackers

    Backend->>Database: Fetch events for each tracker
    Database-->>Backend: Events

    Backend->>Backend: Process & format data

    alt Format: CSV
        Backend->>ExportLib: csv-writer.writeRecords(data)
    else Format: XLSX
        Backend->>ExportLib: ExcelJS.addRows(data)
    else Format: PDF
        Backend->>ExportLib: PDFKit.table(data)
    end

    ExportLib->>FileSystem: Write temp file
    FileSystem-->>ExportLib: File created
    ExportLib-->>Backend: File path

    Backend->>FileSystem: Read file stream
    FileSystem-->>Backend: File stream

    Backend-->>Frontend: Stream file<br/>Content-Type: application/...<br/>Content-Disposition: attachment
    Frontend-->>User: Download starts

    Note over Backend,FileSystem: After streaming completes
    Backend->>FileSystem: Delete temp file
```

---

## Security & Authorization Flow

```mermaid
flowchart TD
    Request[API Request] --> HasToken{Has Authorization<br/>Header?}

    HasToken -->|No| Unauth[401 Unauthorized]
    HasToken -->|Yes| ExtractToken[Extract Bearer Token]

    ExtractToken --> VerifyJWT{JWT Valid?}
    VerifyJWT -->|No| InvalidToken[401 Invalid Token]
    VerifyJWT -->|Yes| DecodeToken[Decode JWT Payload]

    DecodeToken --> FindUser{User Exists<br/>in Database?}
    FindUser -->|No| UserNotFound[401 User Not Found]
    FindUser -->|Yes| AttachUser[Attach user to req.user]

    AttachUser --> CheckRole{Admin Route?}
    CheckRole -->|No| AllowAccess[Allow Access to Route]
    CheckRole -->|Yes| IsAdmin{User Role<br/>= 'admin'?}

    IsAdmin -->|No| Forbidden[403 Forbidden]
    IsAdmin -->|Yes| AllowAccess

    AllowAccess --> RouteHandler[Execute Route Handler]
    RouteHandler --> CheckOwnership{Check Resource<br/>Ownership?}

    CheckOwnership -->|Not Required| Execute[Execute Logic]
    CheckOwnership -->|Required| OwnerCheck{Is Owner or Admin?}

    OwnerCheck -->|No| Forbidden
    OwnerCheck -->|Yes| Execute

    Execute --> Response[Return Response]
```

---

## MixPanel Analytics Integration (Planned)

```mermaid
sequenceDiagram
    actor User
    participant Frontend
    participant MixPanel
    participant Backend

    Note over Frontend,MixPanel: User Authentication Events

    User->>Frontend: Login
    Frontend->>Backend: POST /api/auth/login
    Backend-->>Frontend: Success + user data
    Frontend->>MixPanel: track('Login Success')<br/>identify(user.email)
    MixPanel-->>Frontend: Event recorded
    Frontend->>MixPanel: people.set({email, name, role})

    Note over Frontend,MixPanel: Page View Tracking

    User->>Frontend: Navigate to Dashboard
    Frontend->>MixPanel: track('Page Viewed', {page: 'Dashboard'})

    Note over Frontend,MixPanel: Feature Usage Tracking

    User->>Frontend: Create email tracker
    Frontend->>Backend: POST /api/email-tracker
    Backend-->>Frontend: Tracker created
    Frontend->>MixPanel: track('Email Tracker Created',<br/>{recipientEmail, subject})

    Note over Frontend,MixPanel: Activity Tracking

    User->>Frontend: View email insights
    Frontend->>Backend: GET /api/email-insights/summary
    Backend-->>Frontend: Insights data
    Frontend->>MixPanel: track('Email Insights Viewed',<br/>{timeFilter, emailsSent})
```

---

## Monitoring & Logging Architecture (Recommended)

```mermaid
graph TB
    subgraph "Application Layer"
        App[Express App]
        Morgan[Morgan HTTP Logger]
        Winston[Winston Application Logger]
    end

    subgraph "Log Destinations"
        Console[Console Output]
        Files[Log Files<br/>error.log, combined.log]
        CloudWatch[AWS CloudWatch]
    end

    subgraph "Monitoring Services"
        Sentry[Sentry Error Tracking]
        NewRelic[New Relic APM]
    end

    subgraph "Analytics"
        MixPanel[MixPanel Events]
        GoogleAnalytics[Google Analytics]
    end

    App --> Morgan
    App --> Winston

    Morgan --> Console
    Morgan --> Files

    Winston --> Console
    Winston --> Files
    Winston --> CloudWatch

    App -->|Errors| Sentry
    App -->|Performance| NewRelic
    App -->|User Events| MixPanel
    App -->|Page Views| GoogleAnalytics
```

---

## Complete Request Lifecycle

```mermaid
sequenceDiagram
    participant Client
    participant CORS
    participant Express
    participant Auth
    participant Route
    participant Controller
    participant Model
    participant DB
    participant External

    Client->>Express: HTTP Request
    Express->>CORS: Check Origin
    CORS->>Express: Allowed

    Express->>Express: Parse JSON Body
    Express->>Express: Match Route

    alt Protected Route
        Express->>Auth: authMiddleware
        Auth->>Auth: Verify JWT
        Auth->>DB: Find User
        DB-->>Auth: User
        Auth->>Express: Attach req.user
    end

    Express->>Route: Route Handler

    alt Admin Route
        Route->>Route: Check req.user.role
        alt Not Admin
            Route-->>Client: 403 Forbidden
        end
    end

    Route->>Controller: Controller Function
    Controller->>Model: Sequelize Query
    Model->>DB: SQL Query
    DB-->>Model: Results
    Model-->>Controller: Data

    alt External API Call
        Controller->>External: API Request (Resend, GeoIP)
        External-->>Controller: Response
    end

    Controller->>Controller: Process Data
    Controller-->>Route: Return Data
    Route-->>Express: JSON Response
    Express-->>Client: HTTP Response
```

---

**Document Information**
- **Created:** January 26, 2026
- **Format:** Mermaid Diagrams
- **Render:** GitHub, VS Code, mermaid.live

**How to View:**
1. Open in GitHub (automatic rendering)
2. Use VS Code with "Markdown Preview Mermaid Support" extension
3. Copy diagram code to https://mermaid.live for online rendering
