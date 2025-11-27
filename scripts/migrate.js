require('dotenv').config({
  path: `.env.${process.env.NODE_ENV || 'development'}`
});

const { sequelize } = require('../Config/db');
const { DataTypes } = require('sequelize');

async function migrate() {
  try {
    // Add status column to groups table
    await sequelize.query(`
      ALTER TABLE \`groups\` 
      ADD COLUMN \`status\` ENUM('active', 'inactive') NOT NULL DEFAULT 'active';
    `);

    console.log('✅ Migration completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrate(); 