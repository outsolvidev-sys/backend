/**
 * Fix Database Models Script
 * 
 * This script fixes issues with database model references, specifically
 * the case sensitivity issue with the Users table reference in EmailTracker model.
 * 
 * Usage: node scripts/fix-models.js
 */

const fs = require('fs');
const path = require('path');

console.log('Starting model fixes...');

// Fix EmailTracker model
const emailTrackerPath = path.join(__dirname, '..', 'Models', 'EmailTracker.js');
console.log(`Fixing model: ${emailTrackerPath}`);

try {
  let content = fs.readFileSync(emailTrackerPath, 'utf8');
  
  // Replace "Users" with "users" in references
  const updatedContent = content.replace(/model: ["']Users["']/g, 'model: "users"');
  
  // Write the updated content back to the file
  fs.writeFileSync(emailTrackerPath, updatedContent, 'utf8');
  console.log('✅ EmailTracker model updated successfully');
} catch (error) {
  console.error(`❌ Error updating EmailTracker model: ${error.message}`);
}

// Fix EmailEvent model
const emailEventPath = path.join(__dirname, '..', 'Models', 'EmailEvent.js');
console.log(`Fixing model: ${emailEventPath}`);

try {
  let content = fs.readFileSync(emailEventPath, 'utf8');
  
  // Replace "EmailTrackers" with "email_trackers" in references
  const updatedContent = content.replace(/model: ["']EmailTrackers["']/g, 'model: "email_trackers"');
  
  // Write the updated content back to the file
  fs.writeFileSync(emailEventPath, updatedContent, 'utf8');
  console.log('✅ EmailEvent model updated successfully');
} catch (error) {
  console.error(`❌ Error updating EmailEvent model: ${error.message}`);
}

console.log('Model fixes completed!');
console.log('You can now run the server or seed the database.'); 