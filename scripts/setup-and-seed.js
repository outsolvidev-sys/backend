/**
 * Setup and Seed Script
 * 
 * This script runs all necessary steps to set up and seed the database:
 * 1. Fixes model references
 * 2. Seeds the database with test data
 * 
 * Usage: node scripts/setup-and-seed.js
 */

const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting database setup and seeding process...');

// Function to run a script and return a promise
function runScript(scriptPath) {
  return new Promise((resolve, reject) => {
    console.log(`Running script: ${scriptPath}`);
    
    const process = spawn('node', [scriptPath], {
      stdio: 'inherit'
    });
    
    process.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Script exited with code ${code}`));
      }
    });
    
    process.on('error', (err) => {
      reject(err);
    });
  });
}

// Path to scripts
const fixModelsPath = path.join(__dirname, 'fix-models.js');
const seedDataPath = path.join(__dirname, 'seed-data.js');

// Run scripts in sequence
async function runSetup() {
  try {
    // Step 1: Fix model references
    console.log('\n📝 Step 1: Fixing model references...');
    await runScript(fixModelsPath);
    console.log('✅ Model references fixed successfully');
    
    // Step 2: Seed the database
    console.log('\n🌱 Step 2: Seeding the database...');
    await runScript(seedDataPath);
    console.log('✅ Database seeded successfully');
    
    console.log('\n🎉 Setup and seeding completed successfully!');
    console.log('You can now start the server with: npm start');
    
  } catch (error) {
    console.error(`\n❌ Error during setup: ${error.message}`);
    process.exit(1);
  }
}

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n⚠️ Setup process interrupted');
  process.exit(1);
});

// Run the setup
runSetup(); 