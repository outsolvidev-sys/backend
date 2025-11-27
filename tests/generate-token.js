/**
 * Generate JWT Token for Testing
 * 
 * This script generates a JWT token for a specific user ID.
 * The token can be used for testing API endpoints that require authentication.
 * 
 * Usage: node tests/generate-token.js [userId]
 * Where [userId] is the ID of the user to generate a token for (default: 11 for Mangilal)
 */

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
    console.log(`JWT Secret: ${process.env.JWT_SECRET ? 'Secret is set' : 'Secret is NOT set'}`);
    
    // Create a JWT token
    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );
    
    return { user, token };
  } catch (error) {
    console.error('Error creating test token:', error);
    return null;
  }
}

// Main function
async function main() {
  try {
    // Get the user ID from command line arguments or use default (11 for Mangilal)
    const userId = parseInt(process.argv[2]) || 11;
    
    console.log(`Generating token for user ID ${userId}...`);
    
    // Create a test token
    const result = await createTestToken(userId);
    
    if (!result) {
      console.error('Failed to create test token.');
      process.exit(1);
    }
    
    const { user, token } = result;
    
    console.log('\n=== TOKEN INFORMATION ===');
    console.log(`User: ${user.name} (ID: ${user.id})`);
    console.log(`Email: ${user.email}`);
    console.log(`Role: ${user.role}`);
    console.log('\n=== JWT TOKEN ===');
    console.log(token);
    console.log('\n=== USAGE EXAMPLES ===');
    console.log('1. In Postman or similar tool:');
    console.log('   Add header: Authorization: Bearer ' + token);
    console.log('\n2. In browser console:');
    console.log('   localStorage.setItem("token", "' + token + '");');
    console.log('\n3. In curl:');
    console.log(`   curl -H "Authorization: Bearer ${token}" http://localhost:5000/api/activities?page=1&limit=5`);
    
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