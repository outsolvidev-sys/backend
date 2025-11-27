/**
 * Run Seed Script
 * 
 * This script runs the seed-data.js script with proper error handling.
 * It ensures that the database is properly seeded with test data.
 * 
 * Usage: node scripts/run-seed.js
 */

const { spawn } = require('child_process');
const path = require('path');

console.log('Starting database seeding process...');

// Path to the seed-data.js script
const seedScriptPath = path.join(__dirname, 'seed-data.js');

// Spawn a new process to run the seed script
const seedProcess = spawn('node', [seedScriptPath], {
  stdio: 'inherit' // Inherit stdio from parent process
});

// Handle process events
seedProcess.on('error', (error) => {
  console.error(`Error executing seed script: ${error.message}`);
  process.exit(1);
});

seedProcess.on('close', (code) => {
  if (code === 0) {
    console.log('Database seeding completed successfully!');
  } else {
    console.error(`Seed script exited with code ${code}`);
    process.exit(code);
  }
});

// Handle process termination
process.on('SIGINT', () => {
  console.log('Seed process interrupted');
  seedProcess.kill('SIGINT');
  process.exit(1);
});

process.on('SIGTERM', () => {
  console.log('Seed process terminated');
  seedProcess.kill('SIGTERM');
  process.exit(1);
}); 