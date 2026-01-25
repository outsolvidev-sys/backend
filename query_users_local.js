const { Sequelize } = require("sequelize");

// Use the exact configuration from Config/db.js
const sequelize = new Sequelize("dev2", "avnadmin", "AVNS_8H0i5_Dk-PU2fIRoX8E", {
  host: "mysql-38ec5c79-sears4059-8933.i.aivencloud.com",
  port: 14646,
  dialect: "mysql",
  logging: false,
  pool: {
    max: 5,
    min: 0,
    acquire: 60000,
    idle: 10000,
  },
  dialectOptions: {
    ssl: {
      rejectUnauthorized: false, // Skip SSL verification since we don't have the CA cert locally
    },
  },
});

async function queryUsers() {
  try {
    console.log("Connecting to database...");
    await sequelize.authenticate();
    console.log("✅ Connected successfully!\n");

    // Query all users
    const [users] = await sequelize.query(`
      SELECT
        id,
        username,
        email,
        isVerified,
        role,
        createdAt,
        updatedAt
      FROM users
      ORDER BY createdAt DESC
    `);

    console.log(`Found ${users.length} users:\n`);
    console.log("ID | Username | Email | Verified | Role | Created At");
    console.log("─".repeat(100));

    users.forEach(user => {
      const created = new Date(user.createdAt).toISOString().split('T')[0];
      console.log(
        `${user.id} | ${user.username || 'N/A'} | ${user.email} | ${user.isVerified ? 'Yes' : 'No'} | ${user.role || 'user'} | ${created}`
      );
    });

    console.log("\n");

    // Get count of verified vs unverified users
    const [stats] = await sequelize.query(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN isVerified = 1 THEN 1 ELSE 0 END) as verified,
        SUM(CASE WHEN isVerified = 0 THEN 1 ELSE 0 END) as unverified
      FROM users
    `);

    console.log("Statistics:");
    console.log(`Total users: ${stats[0].total}`);
    console.log(`Verified: ${stats[0].verified}`);
    console.log(`Unverified: ${stats[0].unverified}\n`);

    await sequelize.close();
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

queryUsers();
