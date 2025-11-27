/**
 * Test script for the activities endpoint
 * 
 * This script tests the activities endpoint by creating a test user,
 * generating a JWT token, and making a request to the activities endpoint.
 * 
 * Usage: node tests/test-activities.js [userId]
 * If userId is provided, it will test with that specific user.
 */

const axios = require('axios');
const jwt = require('jsonwebtoken');
const { User, EmailTracker, EmailEvent } = require('../Models');
const { sequelize } = require('../Config/db');
const fs = require('fs');
const path = require('path');

// Load environment variables manually
const envFile = fs.readFileSync(path.join(__dirname, '../.env.development'), 'utf8');
const envVars = {};
envFile.split('\n').forEach(line => {
  const parts = line.split('=');
  if (parts.length >= 2) {
    const key = parts[0].trim();
    const value = parts.slice(1).join('=').trim();
    envVars[key] = value;
  }
});

// Base URL for API requests
const API_URL = 'http://localhost:5000/api';
const JWT_SECRET = envVars.JWT_SECRET || 'dev_secret_key';

console.log('Using JWT_SECRET:', JWT_SECRET ? 'Secret is set' : 'Secret is missing');

// Check if a specific user ID was provided as a command line argument
const specifiedUserId = process.argv[2] ? parseInt(process.argv[2]) : null;
if (specifiedUserId) {
  console.log(`Testing with specified user ID: ${specifiedUserId}`);
}

// Function to check trackers for a user
async function checkTrackersForUser(user) {
  try {
    // Count trackers for this user
    const trackerCount = await EmailTracker.count({
      where: { userId: user.id }
    });
    
    console.log(`User ${user.name} (ID: ${user.id}) has ${trackerCount} trackers`);
    
    if (trackerCount > 0) {
      // Get a sample tracker
      const tracker = await EmailTracker.findOne({
        where: { userId: user.id },
        include: [
          {
            model: EmailEvent,
            as: "events"
          }
        ]
      });
      
      if (tracker) {
        console.log(`Sample tracker: ID ${tracker.id}, Subject: ${tracker.emailSubject}`);
        console.log(`Events: ${tracker.events ? tracker.events.length : 0}`);
      }
      
      return { user, trackerCount };
    }
    
    return null;
  } catch (error) {
    console.error(`Error checking trackers for user ${user.id}:`, error);
    return null;
  }
}

// Function to create a test user and generate a JWT token
async function createTestUserAndToken() {
  try {
    // If a specific user ID was provided, use that user
    if (specifiedUserId) {
      const user = await User.findByPk(specifiedUserId);
      if (!user) {
        console.error(`User with ID ${specifiedUserId} not found.`);
        process.exit(1);
      }
      
      console.log(`Using specified user: ${user.name} (ID: ${user.id})`);
      
      // Check trackers for this user
      await checkTrackersForUser(user);
      
      // Generate JWT token
      const token = jwt.sign({ id: user.id }, JWT_SECRET, {
        expiresIn: '1h'
      });
      
      return { user, token };
    }
    
    // Otherwise, find all users
    const users = await User.findAll();
    
    if (users.length === 0) {
      console.error('No users found in the database. Please run the seed script first.');
      process.exit(1);
    }
    
    console.log(`Found ${users.length} users in the database`);
    
    // Check trackers for each user
    const userTrackers = [];
    for (const user of users) {
      const result = await checkTrackersForUser(user);
      if (result && result.trackerCount > 0) {
        userTrackers.push(result);
      }
    }
    
    // Sort by tracker count (descending)
    userTrackers.sort((a, b) => b.trackerCount - a.trackerCount);
    
    if (userTrackers.length === 0) {
      console.error('No users have trackers. Please run the seed script first.');
      process.exit(1);
    }
    
    // Use the user with the most trackers
    const selectedUser = userTrackers[0].user;
    console.log(`Selected user: ${selectedUser.name} (ID: ${selectedUser.id}) with ${userTrackers[0].trackerCount} trackers`);
    
    // Generate JWT token
    const token = jwt.sign({ id: selectedUser.id }, JWT_SECRET, {
      expiresIn: '1h'
    });
    
    return { user: selectedUser, token };
  } catch (error) {
    console.error('Error creating test user and token:', error);
    process.exit(1);
  }
}

// Function to test the activities endpoint
async function testActivitiesEndpoint(token, user) {
  try {
    console.log('Testing activities endpoint...');
    console.log(`Using user ID: ${user.id}`);
    
    // Make request to activities endpoint
    const response = await axios.get(`${API_URL}/activities`, {
      headers: {
        Authorization: `Bearer ${token}`
      },
      params: {
        page: 1,
        limit: 10
      }
    });
    
    console.log('Response status:', response.status);
    
    // Check if the response contains activities
    if (response.data.content && response.data.content.length > 0) {
      console.log(`✅ Found ${response.data.content.length} activities`);
      console.log('First activity:', JSON.stringify(response.data.content[0], null, 2));
    } else {
      console.log('❌ No activities found');
      
      // Check if there are any email trackers in the database for this user
      const trackerCount = await EmailTracker.count({
        where: { userId: user.id }
      });
      console.log(`Email trackers for user ${user.id}: ${trackerCount}`);
      
      // Check if there are any email events in the database
      try {
        // Get trackers for this user
        const trackers = await EmailTracker.findAll({
          where: { userId: user.id }
        });
        
        if (trackers.length > 0) {
          const trackerIds = trackers.map(t => t.id);
          const eventCount = await EmailEvent.count({
            where: {
              trackerId: { [sequelize.Op.in]: trackerIds }
            }
          });
          console.log(`Email events for user ${user.id}'s trackers: ${eventCount}`);
        }
      } catch (eventError) {
        console.error('Error counting events:', eventError.message);
      }
      
      // Check the date filter
      const now = new Date();
      const startDate = new Date(now.setDate(now.getDate() - 90));
      const trackersInDateRange = await EmailTracker.count({
        where: {
          userId: user.id,
          sentDate: { [sequelize.Op.gte]: startDate }
        }
      });
      console.log(`Trackers in last 90 days: ${trackersInDateRange}`);
      
      // Get a sample tracker with its events
      const sampleTracker = await EmailTracker.findOne({
        where: { userId: user.id },
        include: [
          {
            model: EmailEvent,
            as: "events"
          }
        ]
      });
      
      if (sampleTracker) {
        console.log(`Sample tracker details:`);
        console.log(`  ID: ${sampleTracker.id}`);
        console.log(`  Subject: ${sampleTracker.emailSubject}`);
        console.log(`  Recipient: ${sampleTracker.recipientName} (${sampleTracker.recipientEmail})`);
        console.log(`  Sent Date: ${sampleTracker.sentDate}`);
        console.log(`  Events: ${sampleTracker.events ? sampleTracker.events.length : 0}`);
        
        if (sampleTracker.events && sampleTracker.events.length > 0) {
          console.log(`  First event: ${sampleTracker.events[0].eventType} at ${sampleTracker.events[0].timestamp}`);
        }
      }
    }
  } catch (error) {
    console.error('Error testing activities endpoint:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

// Function to create a test tracker for a user
async function createTestTracker(userId) {
  try {
    console.log(`Creating a test tracker for user ${userId}...`);
    
    // Create a new tracker
    const tracker = await EmailTracker.create({
      userId: userId,
      trackingId: `test-${Date.now()}`,
      emailSubject: "Test Email Subject",
      recipientEmail: "test@example.com",
      recipientName: "Test Recipient",
      sentFrom: "Test Sender",
      sentDate: new Date()
    });
    
    console.log(`Created test tracker with ID: ${tracker.id}`);
    
    // Create a test event
    const event = await EmailEvent.create({
      trackerId: tracker.id,
      eventType: "opened",
      timestamp: new Date(),
      ipAddress: "127.0.0.1",
      userAgent: "Test User Agent",
      device: "Test Device",
      location: "Test Location"
    });
    
    console.log(`Created test event with ID: ${event.id}`);
    
    return { tracker, event };
  } catch (error) {
    console.error('Error creating test tracker:', error);
    return null;
  }
}

// Main function
async function main() {
  try {
    // Create test user and token
    const { user, token } = await createTestUserAndToken();
    
    // If the user has no trackers, create a test tracker
    const trackerCount = await EmailTracker.count({
      where: { userId: user.id }
    });
    
    if (trackerCount === 0) {
      console.log(`User ${user.id} has no trackers. Creating a test tracker...`);
      await createTestTracker(user.id);
    }
    
    // Test activities endpoint
    await testActivitiesEndpoint(token, user);
    
    // Close database connection
    await sequelize.close();
    console.log('Test completed');
  } catch (error) {
    console.error('Error in main function:', error);
    process.exit(1);
  }
}

// Run the main function
main();