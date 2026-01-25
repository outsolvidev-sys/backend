/**
 * List All Users Script
 *
 * This script displays all users in the database with their details.
 * It helps you see all registered users and identify which ones to keep or delete.
 *
 * Usage: node scripts/list-all-users.js
 */

const { sequelize } = require('../Config/db');
const User = require('../Models/User');

async function listAllUsers() {
  try {
    console.log('Connecting to database...\n');

    // Fetch all users ordered by creation date (newest first)
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'role', 'is_verified', 'last_login', 'created_at'],
      order: [['created_at', 'DESC']]
    });

    console.log(`Found ${users.length} users:\n`);
    console.log('─'.repeat(120));
    console.log(`${'ID'.padEnd(5)} | ${'Name'.padEnd(25)} | ${'Email'.padEnd(35)} | ${'Role'.padEnd(8)} | ${'Verified'.padEnd(8)} | ${'Created'.padEnd(12)}`);
    console.log('─'.repeat(120));

    users.forEach(user => {
      const id = user.id.toString().padEnd(5);
      const name = (user.name || 'N/A').substring(0, 25).padEnd(25);
      const email = user.email.substring(0, 35).padEnd(35);
      const role = (user.role || 'member').padEnd(8);
      const verified = (user.is_verified ? 'Yes' : 'No').padEnd(8);
      const created = user.created_at.toISOString().split('T')[0].padEnd(12);

      console.log(`${id} | ${name} | ${email} | ${role} | ${verified} | ${created}`);
    });

    console.log('─'.repeat(120));

    // Show statistics
    const verified = users.filter(u => u.is_verified).length;
    const unverified = users.filter(u => !u.is_verified).length;
    const admins = users.filter(u => u.role === 'admin').length;
    const managers = users.filter(u => u.role === 'manager').length;
    const members = users.filter(u => u.role === 'member' || !u.role).length;

    console.log('\nStatistics:');
    console.log(`  Total users: ${users.length}`);
    console.log(`  Verified: ${verified}`);
    console.log(`  Unverified: ${unverified}`);
    console.log(`  Admins: ${admins}`);
    console.log(`  Managers: ${managers}`);
    console.log(`  Members: ${members}`);
    console.log('');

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

// Run the script
listAllUsers();
