/**
 * Make User Admin Script
 *
 * This script updates a user's role to 'admin' and ensures they are verified.
 *
 * Usage: node scripts/make-user-admin.js <userId>
 */

const { sequelize } = require('../Config/db');
const User = require('../Models/User');

async function makeUserAdmin() {
  try {
    const userId = process.argv[2];

    if (!userId) {
      console.log('❌ Error: Please provide a user ID');
      console.log('Usage: node scripts/make-user-admin.js <userId>');
      await sequelize.close();
      process.exit(1);
    }

    console.log(`\nUpdating user ID ${userId} to admin...\n`);

    // Find the user
    const user = await User.findByPk(userId);

    if (!user) {
      console.log(`❌ Error: User with ID ${userId} not found`);
      await sequelize.close();
      process.exit(1);
    }

    // Show current user details
    console.log('Current user details:');
    console.log(`   ID: ${user.id}`);
    console.log(`   Name: ${user.name}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Verified: ${user.is_verified ? 'Yes' : 'No'}\n`);

    // Update to admin
    await user.update({
      role: 'admin',
      is_verified: true
    });

    console.log('✅ User updated successfully!\n');
    console.log('New details:');
    console.log(`   ID: ${user.id}`);
    console.log(`   Name: ${user.name}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Verified: ${user.is_verified ? 'Yes' : 'No'}\n`);

    console.log('You can now log in as this user and access the admin panel at:');
    console.log('   http://your-server-ip:5000/admin.html\n');

    await sequelize.close();

  } catch (error) {
    console.error('❌ Error making user admin:', error.message);

    try {
      await sequelize.close();
    } catch (closeError) {
      console.error('Failed to close database connection:', closeError);
    }

    process.exit(1);
  }
}

// Run the script
makeUserAdmin();
