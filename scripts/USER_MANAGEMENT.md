# User Management Scripts

These scripts help you manage users in your database without an admin panel.

## Prerequisites

- SSH/SSM access to the EC2 server
- Node.js installed on the server
- Access to the `/var/www/myproject/BACKEND/` directory

## Available Scripts

### 1. List All Users

**Purpose:** View all users in the database with their details

**Usage:**
```bash
cd /var/www/myproject/BACKEND/
node scripts/list-all-users.js
```

**Output Example:**
```
Found 15 users:

────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
ID    | Name                      | Email                               | Role     | Verified | Created
────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
12    | John Doe                  | john@example.com                    | admin    | Yes      | 2024-01-20
11    | Test User 1               | test1@example.com                   | member   | No       | 2024-01-19
10    | Test User 2               | test2@example.com                   | member   | No       | 2024-01-19
────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

Statistics:
  Total users: 15
  Verified: 8
  Unverified: 7
  Admins: 2
  Managers: 1
  Members: 12
```

### 2. Delete Users

**Purpose:** Remove specific users from the database (including their email trackers and events)

**Usage:**
```bash
cd /var/www/myproject/BACKEND/
node scripts/delete-users.js [userId1] [userId2] [userId3] ...
```

**Examples:**

Delete a single user:
```bash
node scripts/delete-users.js 11
```

Delete multiple users:
```bash
node scripts/delete-users.js 11 12 13
```

**Output Example:**
```
Attempting to delete 2 user(s): 11, 12

Processing user ID 11...
  Found user: Test User 1 (test1@example.com)
  Found 5 email tracker(s) for this user
    Deleted 12 event(s) for tracker 45
    Deleted 8 event(s) for tracker 46
    ...
  Deleted 5 tracker(s)
  ✅ Successfully deleted user: Test User 1 (ID: 11)

Processing user ID 12...
  Found user: Test User 2 (test2@example.com)
  ✅ Successfully deleted user: Test User 2 (ID: 12)

Deletion complete!
```

## Workflow for Cleaning Up Test Users

1. **List all users** to see who exists:
   ```bash
   node scripts/list-all-users.js
   ```

2. **Identify test users** by looking at:
   - Email addresses (e.g., test@, temp@, etc.)
   - Creation dates (recent test accounts)
   - Unverified status
   - Names (e.g., "Test User", "Temp Account")

3. **Delete unwanted users** by their IDs:
   ```bash
   node scripts/delete-users.js 5 7 9 11
   ```

4. **Verify deletion** by listing users again:
   ```bash
   node scripts/list-all-users.js
   ```

## Safety Notes

- **Deletion is permanent** - there is no undo
- The scripts automatically delete related data (email trackers and events)
- Always double-check user IDs before deletion
- Consider keeping at least one admin user
- Test users with no verification email are usually safe to delete

## Deploying Scripts to Production

To upload these scripts to your EC2 server:

1. Connect to EC2 via AWS Systems Manager:
   ```bash
   aws ssm start-session --target i-0da68c2e5d86dae46 --region eu-north-1
   ```

2. Copy the script files to the server scripts directory:
   - Upload `list-all-users.js` to `/var/www/myproject/BACKEND/scripts/`
   - Upload `delete-users.js` to `/var/www/myproject/BACKEND/scripts/`

3. Make sure they have proper permissions:
   ```bash
   sudo chmod +x /var/www/myproject/BACKEND/scripts/*.js
   ```

## Troubleshooting

**Script fails with "Cannot find module":**
- Make sure you're in the `/var/www/myproject/BACKEND/` directory
- Verify Node.js is installed: `node --version`
- Check that node_modules exists in the BACKEND directory

**Database connection fails:**
- Verify the `.env.development` file has correct database credentials
- Check that the backend server can connect to the database

**Permission denied:**
- Run with sudo if needed: `sudo node scripts/list-all-users.js`
- Check file ownership: `ls -la scripts/`
