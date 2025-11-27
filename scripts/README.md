# Database Scripts

This directory contains utility scripts for managing the database and test data.

## Available Scripts

### Setup and Seed (Recommended)

Runs all necessary steps to set up and seed the database in the correct sequence:
1. Fixes model references
2. Seeds the database with test data

```bash
node scripts/setup-and-seed.js
```

This is the recommended script to run for a complete setup.

### Fix Database Models

Fixes issues with database model references, specifically the case sensitivity issue with table references.

```bash
node scripts/fix-models.js
```

This script should be run before starting the server or seeding the database if you encounter issues with table references.

### Seed Database

Populates the database with dummy data for testing and development purposes. This script creates:

- 10 users with different roles and profiles
- 5 groups with random members
- 5 invitations to groups
- 50 email trackers with various subjects and recipients
- Email open and click events for the trackers

```bash
node scripts/seed-data.js
```

**Warning**: This script uses `{ force: true }` with `sequelize.sync()`, which will drop all existing tables and recreate them. Do not run this on a production database!

### Run Seed Script

A wrapper script that runs the seed-data.js script with proper error handling.

```bash
node scripts/run-seed.js
```

### Add Trackers for All Users

Adds email trackers and events for all existing users in the database. This is useful to ensure that every user has data to display in the activities endpoint.

```bash
node scripts/add-trackers-for-all-users.js [count]
```

Where `[count]` is the number of trackers to add per user (default: 3).

This script:
- Checks each user's existing tracker count
- Adds new trackers only if the user has fewer than the specified count
- Creates random open and click events for each new tracker
- Does not delete or modify existing data

### Add Trackers for Specific User

Adds email trackers and events for a specific user in the database. This is useful when you need to ensure a particular user has data to display in the activities endpoint.

```bash
node scripts/add-trackers-for-user.js [userId] [count]
```

Where:
- `[userId]` is the ID of the user to add trackers for (required)
- `[count]` is the number of trackers to add (default: 5)

This script:
- Creates trackers with recent dates (within the last 30 days)
- Always creates open events for each tracker
- Creates click events for most trackers (80% chance)
- Ensures the user will have data in the activities API

### Add Complete Test Data

Adds comprehensive test data for all existing users across all tables in the system. This is the most complete script for ensuring that every user has sufficient data to test all APIs in the application.

```bash
node scripts/add-complete-test-data.js
```

This script:
- Ensures all users have complete profile information
- Adds email trackers (5 per user) with open and click events
- **Ensures each user has at least 3 recent trackers (within the last 90 days) for the activities API**
- Creates groups (1 per 3 users, minimum 3 groups)
- Adds users as members to groups
- Creates invites for groups
- Does not delete or modify existing data

This is the recommended script to run if you want to test all APIs with realistic data, especially the activities API which requires recent data.

### Add Test Teams

```bash
node scripts/add-test-teams.js
```

This script creates test users and groups for team management testing:

- Creates 6 test users with different roles (admin, manager, regular users)
- Creates 4 groups (3 active, 1 inactive)
- Sets up various group memberships with different permission levels (owner, admin, member)

All test users have the password: `password123`

This is useful for testing:
- User management features
- Group creation and management
- Permission systems
- Team collaboration features

## Usage Workflow

For a fresh setup or to reset your database with test data:

1. Run the setup and seed script (recommended):
   ```bash
   node scripts/setup-and-seed.js
   ```

Or, if you prefer to run the steps individually:

1. Fix any model issues:
   ```bash
   node scripts/fix-models.js
   ```

2. Seed the database with test data:
   ```bash
   node scripts/run-seed.js
   ```

3. Start the server:
   ```bash
   npm start
   ```

If you need to add trackers for specific users or all users:

```bash
node scripts/add-trackers-for-all-users.js 5  # Add 5 trackers per user
node scripts/add-trackers-for-user.js 11 10   # Add 10 trackers for user with ID 11
```

If you need comprehensive test data for all APIs:

```bash
node scripts/add-complete-test-data.js
```

## Test Data

The seed script creates the following test data:

### Users
- 10 users with random profiles
- All users have the password: `password123`
- Users have different roles: admin, manager, member

### Groups
- 5 groups with random members
- Each group has 3-7 members
- Group owners are automatically added as admins

### Email Trackers
- 50 email trackers with various subjects and recipients
- 80% of emails are marked as opened
- 60% of opened emails have link clicks
- At least 3 recent trackers per user (within the last 90 days)

### Events
- Open events include IP address, device, and location information
- Click events include the URL that was clicked

## Customization

You can modify the `seed-data.js` script to change the amount or type of test data generated. The script includes arrays of sample data that you can extend or modify as needed. 