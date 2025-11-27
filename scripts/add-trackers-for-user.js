/**
 * Add Trackers for Specific User Script
 * 
 * This script adds email trackers and events for a specific user in the database.
 * It ensures that the user has data to display in the activities endpoint.
 * 
 * Usage: node scripts/add-trackers-for-user.js [userId] [count]
 * Where [userId] is the ID of the user to add trackers for (required)
 * and [count] is the number of trackers to add (default: 5)
 */

const { v4: uuidv4 } = require('uuid');
const { sequelize } = require('../Config/db');
const User = require('../Models/User');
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

// Function to create a tracker for a user
async function createTrackerForUser(user) {
  try {
    const recipientName = getRandomItem(recipientNames);
    const recipientEmail = recipientName.toLowerCase().replace(' ', '.') + '@' + getRandomItem(domains);
    
    // Create a tracker with a recent date (within the last 30 days)
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sentDate = randomDate(thirtyDaysAgo, now);
    
    const tracker = await EmailTracker.create({
      userId: user.id,
      trackingId: uuidv4(),
      emailSubject: getRandomItem(emailSubjects),
      recipientEmail,
      recipientName,
      sentFrom: getRandomItem(sentFromOptions),
      sentDate
    });
    
    console.log(`Created tracker: ID ${tracker.id}, Subject: ${tracker.emailSubject}, Date: ${tracker.sentDate}`);
    
    // Always create open events (100% chance)
    const openCount = getRandomNumber(1, 3);
    
    for (let i = 0; i < openCount; i++) {
      const timestamp = randomDate(new Date(tracker.sentDate), new Date());
      const device = getRandomItem(devices);
      const location = getRandomItem(locations);
      
      const event = await EmailEvent.create({
        trackerId: tracker.id,
        eventType: 'opened',
        timestamp,
        ipAddress: `192.168.${getRandomNumber(1, 255)}.${getRandomNumber(1, 255)}`,
        userAgent: `Mozilla/5.0 (${device}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36`,
        device,
        location
      });
      
      console.log(`  Created open event: ID ${event.id}, Date: ${event.timestamp}`);
    }
    
    // Create click events (80% chance)
    const wereLinksClicked = Math.random() < 0.8;
    
    if (wereLinksClicked) {
      const clickCount = getRandomNumber(1, 2);
      
      for (let i = 0; i < clickCount; i++) {
        const timestamp = randomDate(new Date(tracker.sentDate), new Date());
        const device = getRandomItem(devices);
        const location = getRandomItem(locations);
        
        const event = await EmailEvent.create({
          trackerId: tracker.id,
          eventType: 'clicked',
          timestamp,
          ipAddress: `192.168.${getRandomNumber(1, 255)}.${getRandomNumber(1, 255)}`,
          userAgent: `Mozilla/5.0 (${device}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36`,
          device,
          location,
          linkUrl: getRandomItem(linkUrls)
        });
        
        console.log(`  Created click event: ID ${event.id}, Date: ${event.timestamp}`);
      }
    }
    
    return tracker;
  } catch (error) {
    console.error(`Error creating tracker:`, error);
    return null;
  }
}

// Main function
async function main() {
  try {
    // Get the user ID and count from command line arguments
    const userId = parseInt(process.argv[2]);
    const count = parseInt(process.argv[3]) || 5;
    
    if (!userId) {
      console.error('Please provide a user ID as the first argument.');
      process.exit(1);
    }
    
    console.log(`Adding ${count} trackers for user ID ${userId}...`);
    
    // Find the user
    const user = await User.findByPk(userId);
    
    if (!user) {
      console.error(`User with ID ${userId} not found.`);
      process.exit(1);
    }
    
    console.log(`Found user: ${user.name} (ID: ${user.id})`);
    
    // Delete any existing trackers for this user
    const existingTrackers = await EmailTracker.findAll({
      where: { userId: user.id }
    });
    
    console.log(`Found ${existingTrackers.length} existing trackers for user ${user.name}.`);
    
    // Create new trackers
    console.log(`Creating ${count} new trackers for user ${user.name}...`);
    
    for (let i = 0; i < count; i++) {
      await createTrackerForUser(user);
    }
    
    // Verify recent trackers
    const now = new Date();
    const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    
    const recentTrackerCount = await EmailTracker.count({
      where: { 
        userId: user.id,
        sentDate: { [Op.gte]: ninetyDaysAgo }
      }
    });
    
    console.log(`User ${user.name} now has ${recentTrackerCount} recent trackers (within the last 90 days).`);
    
    console.log('Finished adding trackers for user.');
    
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