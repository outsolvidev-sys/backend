/**
 * Test Activities Endpoint
 * 
 * This script tests the activities endpoint and logs the response.
 * It helps diagnose issues with the endpoint.
 */

const axios = require('axios');
const jwt = require('jsonwebtoken');
const { User } = require('../Models');
require('dotenv').config({ path: '.env.development' });

// Function to create a test token for a user
async function createTestToken(userId) {
  try {
    // Find the user
    const user = await User.findByPk(userId);
    
    if (!user) {
      console.error(`User with ID ${userId} not found.`);
      return null;
    }
    
    console.log(`Creating token for user: ${user.name} (ID: ${user.id})`);
    
    // Create a JWT token
    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '1h' }
    );
    
    return { user, token };
  } catch (error) {
    console.error('Error creating test token:', error);
    return null;
  }
}

// Function to test the activities endpoint
async function testActivitiesEndpoint(token, userId) {
  try {
    console.log('Testing activities endpoint...');
    
    // Make a request to the activities endpoint
    const response = await axios.get('http://localhost:5000/api/activities', {
      params: {
        page: 1,
        limit: 5,
        timeFilter: 'last90days',
        search: ''
      },
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    console.log('Response status:', response.status);
    console.log('Response data:', JSON.stringify(response.data, null, 2));
    
    // Check if there are activities
    if (response.data && response.data.activities && response.data.activities.length > 0) {
      console.log(`Found ${response.data.activities.length} activities for user ${userId}`);
    } else {
      console.log(`No activities found for user ${userId}`);
      
      // Check if the user has trackers
      const { sequelize } = require('../Config/db');
      const [trackers] = await sequelize.query(`
        SELECT * FROM email_trackers 
        WHERE user_id = ${userId} 
        AND sent_date >= DATE_SUB(NOW(), INTERVAL 90 DAY)
      `);
      
      console.log(`User has ${trackers.length} trackers in the last 90 days:`);
      trackers.forEach(tracker => {
        console.log(`  ID: ${tracker.id}, Subject: ${tracker.email_subject}, Date: ${tracker.sent_date}`);
      });
      
      // Check if the trackers have events
      const [events] = await sequelize.query(`
        SELECT e.* FROM email_events e
        JOIN email_trackers t ON e.tracker_id = t.id
        WHERE t.user_id = ${userId}
        AND t.sent_date >= DATE_SUB(NOW(), INTERVAL 90 DAY)
      `);
      
      console.log(`User's trackers have ${events.length} events in the last 90 days`);
    }
    
    return response.data;
  } catch (error) {
    console.error('Error testing activities endpoint:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    return null;
  }
}

// Main function
async function main() {
  try {
    // Get the user ID from command line arguments or use default (11 for Mangilal)
    const userId = parseInt(process.argv[2]) || 11;
    
    console.log(`Testing activities endpoint for user ID ${userId}...`);
    
    // Create a test token
    const result = await createTestToken(userId);
    
    if (!result) {
      console.error('Failed to create test token.');
      process.exit(1);
    }
    
    const { user, token } = result;
    
    // Test the activities endpoint
    await testActivitiesEndpoint(token, userId);
    
    console.log('Test completed.');
    
    // Close database connection
    const { sequelize } = require('../Config/db');
    await sequelize.close();
    
  } catch (error) {
    console.error('Error in main function:', error);
    
    // Close database connection
    try {
      const { sequelize } = require('../Config/db');
      await sequelize.close();
    } catch (closeError) {
      console.error('Failed to close database connection:', closeError);
    }
    
    process.exit(1);
  }
}

// Run the main function
main(); 