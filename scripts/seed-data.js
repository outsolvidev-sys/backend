/**
 * Seed Data Script
 * 
 * This script populates the database with dummy data for testing and development.
 * It creates users, groups, email trackers, and email events.
 * 
 * Usage: node scripts/seed-data.js
 */

const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { sequelize } = require('../Config/db');
const User = require('../Models/User');
const Group = require('../Models/Group');
const GroupMember = require('../Models/GroupMember');
const Invite = require('../Models/Invite');
const EmailTracker = require('../Models/EmailTracker');
const EmailEvent = require('../Models/EmailEvent');

// Helper function to generate random date within a range
const randomDate = (start, end) => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

// Helper function to get random item from array
const getRandomItem = (array) => {
  return array[Math.floor(Math.random() * array.length)];
};

// Helper function to get random number within range
const getRandomNumber = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

// Sample data
const userNames = [
  'John Doe', 'Jane Smith', 'Michael Johnson', 'Emily Davis', 'Robert Wilson',
  'Sarah Brown', 'David Miller', 'Jennifer Taylor', 'Christopher Anderson', 'Lisa Thomas'
];

const domains = ['gmail.com', 'outlook.com', 'yahoo.com', 'company.com', 'example.org'];
const cities = ['New York', 'London', 'Toronto', 'Sydney', 'Berlin', 'Paris', 'Tokyo', 'Singapore'];
const countries = ['USA', 'UK', 'Canada', 'Australia', 'Germany', 'France', 'Japan', 'Singapore'];
const states = ['NY', 'CA', 'TX', 'FL', 'IL', 'PA', 'OH', 'GA'];
const genders = ['Male', 'Female', 'Other', 'Prefer not to say'];
const roles = ['admin', 'manager', 'member'];

const groupNames = [
  'Marketing Team', 'Sales Department', 'Engineering Team', 'Customer Support',
  'Product Development', 'Human Resources', 'Finance Department', 'Executive Team'
];

const emailSubjects = [
  'Meeting Tomorrow', 'Project Update', 'Weekly Report', 'Important Announcement',
  'Conference Invitation', 'Product Launch', 'Customer Feedback', 'Team Building Event',
  'Quarterly Review', 'Holiday Schedule', 'Training Session', 'New Policy'
];

const devices = ['iPhone', 'Android', 'Chrome', 'Firefox', 'Safari', 'Edge', 'Outlook', 'Gmail'];
const locations = [
  'New York, USA', 'London, UK', 'Toronto, Canada', 'Sydney, Australia',
  'Berlin, Germany', 'Paris, France', 'Tokyo, Japan', 'Singapore'
];

const linkUrls = [
  'https://example.com/meeting-details',
  'https://example.com/project-update',
  'https://example.com/report',
  'https://example.com/announcement',
  'https://example.com/invitation',
  'https://example.com/product',
  'https://example.com/feedback',
  'https://example.com/event'
];

// Seed data function
const seedData = async () => {
  try {
    console.log('Starting database seeding...');
    
    // Disable foreign key checks before dropping tables
    console.log('Disabling foreign key checks...');
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
    
    // Sync database models with force: true to drop and recreate tables
    console.log('Dropping and recreating tables...');
    await sequelize.sync({ force: true });
    
    // Enable foreign key checks after recreating tables
    console.log('Enabling foreign key checks...');
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
    
    console.log('Database synchronized');
    
    // Create users
    console.log('Creating users...');
    const users = [];
    const password_hash = await bcrypt.hash('password123', 10);
    
    for (let i = 0; i < 10; i++) {
      const name = userNames[i];
      const email = name.toLowerCase().replace(' ', '.') + '@' + getRandomItem(domains);
      
      const user = await User.create({
        name,
        email,
        password_hash,
        role: getRandomItem(roles),
        is_verified: Math.random() > 0.2, // 80% chance of being verified
        address_line: `${getRandomNumber(100, 999)} Main St`,
        city: getRandomItem(cities),
        state: getRandomItem(states),
        gender: getRandomItem(genders),
        country: getRandomItem(countries),
        zip_code: `${getRandomNumber(10000, 99999)}`,
        last_login: randomDate(new Date(2023, 0, 1), new Date())
      });
      
      users.push(user);
    }
    
    // Create groups
    console.log('Creating groups...');
    const groups = [];
    
    for (let i = 0; i < 5; i++) {
      const owner = getRandomItem(users);
      const manager = getRandomItem(users);
      
      const group = await Group.create({
        name: groupNames[i],
        manager_name: manager.name,
        manager_email: manager.email,
        owner_id: owner.id
      });
      
      groups.push(group);
    }
    
    // Create group members
    console.log('Creating group members...');
    
    for (const group of groups) {
      // Add 3-7 members to each group
      const memberCount = getRandomNumber(3, 7);
      const groupMembers = new Set();
      
      // Always add the owner as admin
      const owner = users.find(user => user.id === group.owner_id);
      await GroupMember.create({
        group_id: group.id,
        user_id: owner.id,
        role: 'admin'
      });
      groupMembers.add(owner.id);
      
      // Add random members
      while (groupMembers.size < memberCount) {
        const user = getRandomItem(users);
        if (!groupMembers.has(user.id)) {
          await GroupMember.create({
            group_id: group.id,
            user_id: user.id,
            role: Math.random() > 0.7 ? 'admin' : 'member' // 30% chance of being admin
          });
          groupMembers.add(user.id);
        }
      }
    }
    
    // Create invites
    console.log('Creating invites...');
    
    for (let i = 0; i < 5; i++) {
      const inviter = getRandomItem(users);
      const group = getRandomItem(groups);
      const email = `invite${i}@${getRandomItem(domains)}`;
      
      await Invite.create({
        email,
        token: uuidv4(),
        inviter_id: inviter.id,
        group_id: group.id,
        role: Math.random() > 0.7 ? 'admin' : 'member',
        status: getRandomItem(['pending', 'accepted', 'expired']),
        expires_at: randomDate(new Date(), new Date(Date.now() + 7 * 24 * 60 * 60 * 1000))
      });
    }
    
    // Create email trackers
    console.log('Creating email trackers...');
    const trackers = [];
    
    for (let i = 0; i < 50; i++) {
      const user = getRandomItem(users);
      const recipientName = getRandomItem(userNames);
      const recipientEmail = recipientName.toLowerCase().replace(' ', '.') + '@' + getRandomItem(domains);
      
      const tracker = await EmailTracker.create({
        userId: user.id,
        trackingId: uuidv4(),
        emailSubject: getRandomItem(emailSubjects),
        recipientEmail,
        recipientName,
        sentFrom: getRandomItem(['Outlook Plugin', 'Gmail Extension', 'Web App']),
        sentDate: randomDate(new Date(2023, 0, 1), new Date())
      });
      
      trackers.push(tracker);
    }
    
    // Create email events
    console.log('Creating email events...');
    
    for (const tracker of trackers) {
      // Determine if email was opened (80% chance)
      const wasOpened = Math.random() < 0.8;
      
      if (wasOpened) {
        // Create 1-3 open events
        const openCount = getRandomNumber(1, 3);
        
        for (let i = 0; i < openCount; i++) {
          const timestamp = randomDate(new Date(tracker.sentDate), new Date());
          const device = getRandomItem(devices);
          const location = getRandomItem(locations);
          
          await EmailEvent.create({
            trackerId: tracker.id,
            eventType: 'opened',
            timestamp,
            ipAddress: `192.168.${getRandomNumber(1, 255)}.${getRandomNumber(1, 255)}`,
            userAgent: `Mozilla/5.0 (${device}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36`,
            device,
            location
          });
        }
        
        // Determine if links were clicked (60% chance if opened)
        const wereLinksClicked = Math.random() < 0.6;
        
        if (wereLinksClicked) {
          // Create 1-2 click events
          const clickCount = getRandomNumber(1, 2);
          
          for (let i = 0; i < clickCount; i++) {
            const timestamp = randomDate(new Date(tracker.sentDate), new Date());
            const device = getRandomItem(devices);
            const location = getRandomItem(locations);
            
            await EmailEvent.create({
              trackerId: tracker.id,
              eventType: 'clicked',
              timestamp,
              ipAddress: `192.168.${getRandomNumber(1, 255)}.${getRandomNumber(1, 255)}`,
              userAgent: `Mozilla/5.0 (${device}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36`,
              device,
              location,
              linkUrl: getRandomItem(linkUrls)
            });
          }
        }
      }
    }
    
    console.log('Database seeding completed successfully!');
    console.log(`Created: ${users.length} users, ${groups.length} groups, ${trackers.length} email trackers`);
    
    // Close database connection
    await sequelize.close();
    
  } catch (error) {
    console.error('Error seeding database:', error);
    
    // Try to re-enable foreign key checks in case of error
    try {
      await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
    } catch (innerError) {
      console.error('Failed to re-enable foreign key checks:', innerError);
    }
    
    // Close database connection
    try {
      await sequelize.close();
    } catch (closeError) {
      console.error('Failed to close database connection:', closeError);
    }
    
    process.exit(1);
  }
};

// Run the seed function
seedData(); 