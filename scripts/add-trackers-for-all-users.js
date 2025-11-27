/**
 * Add Trackers for All Users Script
 * 
 * This script adds email trackers and events for all existing users in the database.
 * It ensures that every user has data to display in the activities endpoint.
 * 
 * Usage: node scripts/add-trackers-for-all-users.js [count]
 * Where [count] is the number of trackers to add per user (default: 3)
 */

const { v4: uuidv4 } = require('uuid');
const { sequelize } = require('../Config/db');
const User = require('../Models/User');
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
    
    // Create a tracker
    const tracker = await EmailTracker.create({
      userId: user.id,
      trackingId: uuidv4(),
      emailSubject: getRandomItem(emailSubjects),
      recipientEmail,
      recipientName,
      sentFrom: getRandomItem(sentFromOptions),
      sentDate: randomDate(new Date(2023, 0, 1), new Date())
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

// Main function
async function main() {
  try {
    // Get the count from command line arguments
    const count = parseInt(process.argv[2]) || 3;
    console.log(`Adding ${count} trackers per user...`);
    
    // Find all users
    const users = await User.findAll();
    
    if (users.length === 0) {
      console.error('No users found in the database.');
      process.exit(1);
    }
    
    console.log(`Found ${users.length} users in the database.`);
    
    // Process each user
    for (const user of users) {
      // Check existing trackers
      const existingCount = await EmailTracker.count({
        where: { userId: user.id }
      });
      
      console.log(`User ${user.name} (ID: ${user.id}) has ${existingCount} existing trackers.`);
      
      // Add trackers if needed
      if (existingCount < count) {
        const neededCount = count - existingCount;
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
    
    console.log('Finished adding trackers for all users.');
    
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