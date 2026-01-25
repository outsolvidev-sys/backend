/**
 * Create Admin User Script
 *
 * This script creates an admin user for testing the admin panel.
 *
 * Usage: node scripts/create-admin-user.js
 */

const bcrypt = require('bcryptjs');
const { sequelize } = require('../Config/db');
const User = require('../Models/User');

async function createAdminUser() {
  try {
    console.log('Creating admin user...\n');

    // Admin user details
    const adminEmail = 'admin@test.com';
    const adminPassword = 'admin123';
    const adminName = 'Admin User';

    // Check if admin already exists
    const existingAdmin = await User.findOne({ where: { email: adminEmail } });

    if (existingAdmin) {
      console.log(`⚠️  Admin user already exists:`);
      console.log(`   Email: ${existingAdmin.email}`);
      console.log(`   Role: ${existingAdmin.role}`);
      console.log(`   Verified: ${existingAdmin.is_verified ? 'Yes' : 'No'}\n`);

      // Update to ensure admin role and verified
      if (existingAdmin.role !== 'admin' || !existingAdmin.is_verified) {
        await existingAdmin.update({
          role: 'admin',
          is_verified: true
        });
        console.log('✅ Updated existing user to admin role and verified\n');
      }

      await sequelize.close();
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    // Create admin user
    const admin = await User.create({
      name: adminName,
      email: adminEmail,
      password_hash: hashedPassword,
      role: 'admin',
      is_verified: true
    });

    console.log('✅ Admin user created successfully!\n');
    console.log('Login Credentials:');
    console.log(`   Email: ${adminEmail}`);
    console.log(`   Password: ${adminPassword}`);
    console.log(`   Role: ${admin.role}`);
    console.log(`   ID: ${admin.id}\n`);

    console.log('You can now log in to the admin panel at:');
    console.log('   http://localhost:5000/admin.html\n');

    await sequelize.close();

  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);

    try {
      await sequelize.close();
    } catch (closeError) {
      console.error('Failed to close database connection:', closeError);
    }

    process.exit(1);
  }
}

// Run the script
createAdminUser();
