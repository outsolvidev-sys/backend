/**
 * Add Complete Test Data Script
 * 
 * This script adds comprehensive test data for all existing users across all tables in the system.
 * It ensures that every user has sufficient data to test all APIs in the application.
 * 
 * Usage: node scripts/add-complete-test-data.js
 */

const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const { sequelize } = require('../Config/db');
const User = require('../Models/User');
const Group = require('../Models/Group');
const GroupMember = require('../Models/GroupMember');
const Invite = require('../Models/Invite');
const EmailTracker = require('../Models/EmailTracker');
const EmailEvent = require('../Models/EmailEvent');
const { Op } = require('sequelize');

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

// Helper function to get random subset of array
const getRandomSubset = (array, min, max) => {
  const count = getRandomNumber(min, Math.min(max, array.length));
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

// Sample data
const emailSubjects = [
  'Meeting Tomorrow', 'Project Update', 'Weekly Report', 'Important Announcement',
  'Conference Invitation', 'Product Launch', 'Customer Feedback', 'Team Building Event',
  'Quarterly Review', 'Holiday Schedule', 'Training Session', 'New Policy'
];

const recipientNames = [
  'John Smith', 'Jane Doe', 'Robert Johnson', 'Emily Williams', 'Michael Brown',
  'Sarah Davis', 'David Miller', 'Jennifer Wilson', 'Christopher Moore', 'Lisa Taylor'
];

const domains = ['gmail.com', 'outlook.com', 'yahoo.com', 'company.com', 'example.org'];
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

const sentFromOptions = ['Outlook Plugin', 'Gmail Extension', 'Web App', 'Mobile App'];

const groupNames = [
  'Marketing Team', 'Sales Department', 'Engineering Team', 'Customer Support',
  'Product Development', 'Human Resources', 'Finance Department', 'Executive Team',
  'Research Team', 'Quality Assurance', 'Design Team', 'Operations'
];

const cities = ['New York', 'London', 'Toronto', 'Sydney', 'Berlin', 'Paris', 'Tokyo', 'Singapore'];
const countries = ['USA', 'UK', 'Canada', 'Australia', 'Germany', 'France', 'Japan', 'Singapore'];
const states = ['NY', 'CA', 'TX', 'FL', 'IL', 'PA', 'OH', 'GA'];
const genders = ['Male', 'Female', 'Other', 'Prefer not to say'];
const roles = ['admin', 'manager', 'member'];

// Function to create a tracker for a user
async function createTrackerForUser(user, ensureRecent = false) {
  try {
    const recipientName = getRandomItem(recipientNames);
    const recipientEmail = recipientName.toLowerCase().replace(' ', '.') + '@' + getRandomItem(domains);
    
    // Create a tracker
    // If ensureRecent is true, make sure the sent date is within the last 90 days
    const sentDate = ensureRecent 
      ? randomDate(new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), new Date()) 
      : randomDate(new Date(2023, 0, 1), new Date());
    
    const tracker = await EmailTracker.create({
      userId: user.id,
      trackingId: uuidv4(),
      emailSubject: getRandomItem(emailSubjects),
      recipientEmail,
      recipientName,
      sentFrom: getRandomItem(sentFromOptions),
      sentDate
    });
    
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
    
    return tracker;
  } catch (error) {
    console.error(`Error creating tracker for user ${user.id}:`, error);
    return null;
  }
}

// Function to create a group with members
async function createGroupWithMembers(users, ownerIndex) {
  try {
    const owner = users[ownerIndex % users.length];
    const manager = users[(ownerIndex + 1) % users.length];
    
    // Create a group
    const group = await Group.create({
      name: `${getRandomItem(groupNames)} ${getRandomNumber(1, 100)}`,
      manager_name: manager.name,
      manager_email: manager.email,
      owner_id: owner.id
    });
    
    console.log(`Created group: ${group.name} (ID: ${group.id})`);
    
    // Add owner as admin
    await GroupMember.create({
      group_id: group.id,
      user_id: owner.id,
      role: 'admin'
    });
    
    // Add 2-5 random members
    const memberCount = getRandomNumber(2, 5);
    const memberSet = new Set([owner.id]);
    
    while (memberSet.size < memberCount + 1 && memberSet.size < users.length) {
      const randomUser = getRandomItem(users);
      if (!memberSet.has(randomUser.id)) {
        await GroupMember.create({
          group_id: group.id,
          user_id: randomUser.id,
          role: Math.random() > 0.7 ? 'admin' : 'member'
        });
        memberSet.add(randomUser.id);
        console.log(`  Added ${randomUser.name} to group ${group.name}`);
      }
    }
    
    return group;
  } catch (error) {
    console.error('Error creating group:', error);
    return null;
  }
}

// Function to create invites
async function createInvites(users, groups) {
  try {
    const inviteCount = Math.min(users.length, groups.length);
    
    for (let i = 0; i < inviteCount; i++) {
      const inviter = getRandomItem(users);
      const group = getRandomItem(groups);
      const email = `invite${i}${Date.now()}@${getRandomItem(domains)}`;
      
      const invite = await Invite.create({
        email,
        token: uuidv4(),
        inviter_id: inviter.id,
        group_id: group.id,
        role: Math.random() > 0.7 ? 'admin' : 'member',
        status: getRandomItem(['pending', 'accepted', 'expired']),
        expires_at: randomDate(new Date(), new Date(Date.now() + 7 * 24 * 60 * 60 * 1000))
      });
      
      console.log(`Created invite for ${email} to group ${group.name}`);
    }
  } catch (error) {
    console.error('Error creating invites:', error);
  }
}

// Function to ensure users have profile data
async function ensureUserProfiles(users) {
  try {
    for (const user of users) {
      // Check if user has complete profile
      if (!user.address_line || !user.city || !user.state || !user.country) {
        // Update user with profile data
        await user.update({
          address_line: user.address_line || `${getRandomNumber(100, 999)} Main St`,
          city: user.city || getRandomItem(cities),
          state: user.state || getRandomItem(states),
          gender: user.gender || getRandomItem(genders),
          country: user.country || getRandomItem(countries),
          zip_code: user.zip_code || `${getRandomNumber(10000, 99999)}`,
          last_login: user.last_login || randomDate(new Date(2023, 0, 1), new Date())
        });
        
        console.log(`Updated profile for user ${user.name}`);
      }
    }
  } catch (error) {
    console.error('Error updating user profiles:', error);
  }
}

// Function to ensure users have recent activity data
async function ensureRecentActivities(users) {
  try {
    const now = new Date();
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    
    for (const user of users) {
      // Check if user has recent trackers (within last 90 days)
      const recentTrackerCount = await EmailTracker.count({
        where: { 
          userId: user.id,
          sentDate: { [Op.gte]: ninetyDaysAgo }
        }
      });
      
      console.log(`User ${user.name} (ID: ${user.id}) has ${recentTrackerCount} recent trackers.`);
      
      // Ensure at least 3 recent trackers
      if (recentTrackerCount < 3) {
        const neededCount = 3 - recentTrackerCount;
        console.log(`Adding ${neededCount} recent trackers for user ${user.name} (ID: ${user.id})...`);
        
        for (let i = 0; i < neededCount; i++) {
          const tracker = await createTrackerForUser(user, true); // true = ensure recent
          if (tracker) {
            console.log(`  Created recent tracker ID: ${tracker.id}, Subject: ${tracker.emailSubject}, Date: ${tracker.sentDate}`);
          }
        }
      } else {
        console.log(`User ${user.name} already has enough recent trackers.`);
      }
    }
  } catch (error) {
    console.error('Error ensuring recent activities:', error);
  }
}

// Main function
async function main() {
  try {
    console.log('Starting to add complete test data...');
    
    // Find all users
    const users = await User.findAll();
    
    if (users.length === 0) {
      console.error('No users found in the database. Please create users first.');
      process.exit(1);
    }
    
    console.log(`Found ${users.length} users in the database.`);
    
    // Ensure all users have complete profiles
    await ensureUserProfiles(users);
    
    // Add email trackers for each user (5 per user)
    for (const user of users) {
      // Check existing trackers
      const existingCount = await EmailTracker.count({
        where: { userId: user.id }
      });
      
      console.log(`User ${user.name} (ID: ${user.id}) has ${existingCount} existing trackers.`);
      
      // Add trackers if needed
      if (existingCount < 5) {
        const neededCount = 5 - existingCount;
        console.log(`Adding ${neededCount} trackers for user ${user.name} (ID: ${user.id})...`);
        
        for (let i = 0; i < neededCount; i++) {
          const tracker = await createTrackerForUser(user);
          if (tracker) {
            console.log(`  Created tracker ID: ${tracker.id}, Subject: ${tracker.emailSubject}`);
          }
        }
      } else {
        console.log(`User ${user.name} already has enough trackers.`);
      }
    }
    
    // Ensure all users have recent activity data (for activities API)
    console.log('Ensuring all users have recent activity data for the activities API...');
    await ensureRecentActivities(users);
    
    // Create groups (1 per 3 users, minimum 3 groups)
    const existingGroups = await Group.findAll();
    console.log(`Found ${existingGroups.length} existing groups.`);
    
    const targetGroupCount = Math.max(3, Math.ceil(users.length / 3));
    
    if (existingGroups.length < targetGroupCount) {
      const neededGroups = targetGroupCount - existingGroups.length;
      console.log(`Creating ${neededGroups} new groups...`);
      
      const createdGroups = [];
      for (let i = 0; i < neededGroups; i++) {
        const group = await createGroupWithMembers(users, i);
        if (group) {
          createdGroups.push(group);
        }
      }
      
      // Create invites for the new groups
      await createInvites(users, createdGroups);
    } else {
      console.log('Sufficient groups already exist.');
      
      // Create some additional invites for existing groups
      await createInvites(users, existingGroups);
    }
    
    console.log('Finished adding complete test data.');
    
    // Close database connection
    await sequelize.close();
    
  } catch (error) {
    console.error('Error in main function:', error);
    
    // Close database connection
    try {
      await sequelize.close();
    } catch (closeError) {
      console.error('Failed to close database connection:', closeError);
    }
    
    process.exit(1);
  }
}

// Run the main function
main(); 