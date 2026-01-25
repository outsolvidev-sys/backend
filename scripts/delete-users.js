/**
 * Delete Users Script
 *
 * This script deletes specific users from the database by their IDs.
 * Use this to clean up test users or unnecessary accounts.
 *
 * Usage: node scripts/delete-users.js [userId1] [userId2] [userId3] ...
 *
 * Examples:
 *   node scripts/delete-users.js 5           # Delete user with ID 5
 *   node scripts/delete-users.js 5 7 9       # Delete users with IDs 5, 7, and 9
 */

const { sequelize } = require('../Config/db');
const User = require('../Models/User');
const EmailTracker = require('../Models/EmailTracker');
const EmailEvent = require('../Models/EmailEvent');

async function deleteUsers(userIds) {
  try {
    console.log('Connecting to database...\n');

    if (!userIds || userIds.length === 0) {
      console.error('❌ Please provide at least one user ID to delete.');
      console.log('\nUsage: node scripts/delete-users.js [userId1] [userId2] ...');
      console.log('Example: node scripts/delete-users.js 5 7 9\n');
      process.exit(1);
    }

    console.log(`Attempting to delete ${userIds.length} user(s): ${userIds.join(', ')}\n`);

    for (const userId of userIds) {
      console.log(`Processing user ID ${userId}...`);

      // Find the user
      const user = await User.findByPk(userId);

      if (!user) {
        console.log(`  ⚠️  User with ID ${userId} not found. Skipping.\n`);
        continue;
      }

      console.log(`  Found user: ${user.name} (${user.email})`);

      // Find and delete related email trackers and events
      const trackers = await EmailTracker.findAll({
        where: { userId: user.id }
      });

      if (trackers.length > 0) {
        console.log(`  Found ${trackers.length} email tracker(s) for this user`);

        // Delete events for each tracker
        for (const tracker of trackers) {
          const eventsDeleted = await EmailEvent.destroy({
            where: { trackerId: tracker.id }
          });
          console.log(`    Deleted ${eventsDeleted} event(s) for tracker ${tracker.id}`);
        }

        // Delete the trackers
        const trackersDeleted = await EmailTracker.destroy({
          where: { userId: user.id }
        });
        console.log(`  Deleted ${trackersDeleted} tracker(s)`);
      }

      // Delete the user
      await user.destroy();
      console.log(`  ✅ Successfully deleted user: ${user.name} (ID: ${userId})\n`);
    }

    console.log('Deletion complete!\n');

    // Close database connection
    await sequelize.close();

  } catch (error) {
    console.error('❌ Error:', error.message);

    try {
      await sequelize.close();
    } catch (closeError) {
      console.error('Failed to close database connection:', closeError);
    }

    process.exit(1);
  }
}

// Get user IDs from command line arguments
const userIds = process.argv.slice(2).map(id => parseInt(id)).filter(id => !isNaN(id));

// Run the script
deleteUsers(userIds);
