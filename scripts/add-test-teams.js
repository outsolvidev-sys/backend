/**
 * Script to add test users and groups for team management testing
 * 
 * This script creates:
 * 1. Multiple test users with different roles
 * 2. Several groups with different configurations
 * 3. Group memberships with various permission levels
 * 
 * Usage: node scripts/add-test-teams.js
 */

require('dotenv').config({
  path: `.env.${process.env.NODE_ENV || 'development'}`
});

const bcrypt = require('bcryptjs');
const { sequelize, connectDB } = require('../Config/db');
const { User, Group, GroupMember } = require('../Models');

// Test data
const testUsers = [
  {
    name: 'Team Admin',
    email: 'admin@example.com',
    password: 'password123',
    role: 'admin'
  },
  {
    name: 'Team Manager',
    email: 'manager@example.com',
    password: 'password123',
    role: 'manager'
  },
  {
    name: 'Team Member 1',
    email: 'member1@example.com',
    password: 'password123',
    role: 'user'
  },
  {
    name: 'Team Member 2',
    email: 'member2@example.com',
    password: 'password123',
    role: 'user'
  },
  {
    name: 'Team Member 3',
    email: 'member3@example.com',
    password: 'password123',
    role: 'user'
  },
  {
    name: 'External User',
    email: 'external@example.com',
    password: 'password123',
    role: 'user'
  }
];

const testGroups = [
  {
    name: 'Marketing Team',
    description: 'Team responsible for all marketing activities',
    isActive: true
  },
  {
    name: 'Sales Team',
    description: 'Team handling all sales operations',
    isActive: true
  },
  {
    name: 'Development Team',
    description: 'Software development team',
    isActive: true
  },
  {
    name: 'Inactive Group',
    description: 'This group is not currently active',
    isActive: false
  }
];

// Group membership configurations
// Format: [userIndex, groupIndex, role]
const groupMemberships = [
  // Admin is owner of all active groups
  [0, 0, 'owner'],
  [0, 1, 'owner'],
  [0, 2, 'owner'],
  
  // Manager is admin in Marketing and Sales
  [1, 0, 'admin'],
  [1, 1, 'admin'],
  [1, 2, 'member'],
  
  // Team members in various groups with different roles
  [2, 0, 'member'],
  [2, 1, 'member'],
  [3, 0, 'member'],
  [3, 2, 'member'],
  [4, 1, 'member'],
  [4, 2, 'member']
];

async function createTestUsers() {
  console.log('Creating test users...');
  const createdUsers = [];
  
  for (const userData of testUsers) {
    // Check if user already exists
    const existingUser = await User.findOne({ where: { email: userData.email } });
    
    if (existingUser) {
      console.log(`User ${userData.email} already exists, skipping...`);
      createdUsers.push(existingUser);
      continue;
    }
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);
    
    // Create user
    const user = await User.create({
      name: userData.name,
      email: userData.email,
      password: hashedPassword,
      role: userData.role,
      isVerified: true,
      status: 'active'
    });
    
    console.log(`Created user: ${user.name} (${user.email})`);
    createdUsers.push(user);
  }
  
  return createdUsers;
}

async function createTestGroups() {
  console.log('\nCreating test groups...');
  const createdGroups = [];
  
  for (const groupData of testGroups) {
    // Check if group already exists
    const existingGroup = await Group.findOne({ where: { name: groupData.name } });
    
    if (existingGroup) {
      console.log(`Group ${groupData.name} already exists, skipping...`);
      createdGroups.push(existingGroup);
      continue;
    }
    
    // Create group
    const group = await Group.create({
      name: groupData.name,
      description: groupData.description,
      isActive: groupData.isActive
    });
    
    console.log(`Created group: ${group.name}`);
    createdGroups.push(group);
  }
  
  return createdGroups;
}

async function createGroupMemberships(users, groups) {
  console.log('\nCreating group memberships...');
  
  for (const [userIndex, groupIndex, role] of groupMemberships) {
    const user = users[userIndex];
    const group = groups[groupIndex];
    
    // Check if membership already exists
    const existingMembership = await GroupMember.findOne({
      where: {
        userId: user.id,
        groupId: group.id
      }
    });
    
    if (existingMembership) {
      console.log(`Membership for ${user.name} in ${group.name} already exists, updating role to ${role}...`);
      await existingMembership.update({ role });
      continue;
    }
    
    // Create membership
    await GroupMember.create({
      userId: user.id,
      groupId: group.id,
      role: role
    });
    
    console.log(`Added ${user.name} to ${group.name} as ${role}`);
  }
}

async function main() {
  try {
    // Connect to database
    await connectDB();
    
    // Create test data
    const users = await createTestUsers();
    const groups = await createTestGroups();
    await createGroupMemberships(users, groups);
    
    console.log('\nTest teams setup completed successfully!');
    console.log('\nTest Users:');
    users.forEach(user => {
      console.log(`- ${user.name} (${user.email}), Role: ${user.role}, ID: ${user.id}`);
    });
    
    console.log('\nTest Groups:');
    groups.forEach(group => {
      console.log(`- ${group.name}, Active: ${group.isActive}, ID: ${group.id}`);
    });
    
    console.log('\nAll users have password: password123');
    
    // Close database connection
    await sequelize.close();
    
  } catch (error) {
    console.error('Error setting up test teams:', error);
    process.exit(1);
  }
}

// Run the script
main(); 