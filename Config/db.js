// // const { Sequelize } = require("sequelize");

// // const sequelize = new Sequelize(
// //   process.env.DB_NAME,
// //   process.env.DB_USER,
// //   process.env.DB_PASS,
// //   {
// //     host: process.env.DB_HOST,
// //     dialect: process.env.DB_DIALECT || "mysql",
// //     logging: false,
// //   }
// // );

// // const connectDB = async () => {
// //   try {
// //     await sequelize.authenticate();
// //     console.log(`✅ MySQL Connected: ${process.env.NODE_ENV} Mode`);
// //   } catch (error) {
// //     console.error("❌ MySQL Connection Error:", error);
// //     process.exit(1);
// //   }
// // };

// // module.exports = { sequelize, connectDB };

// const { Sequelize } = require("sequelize");
// const fs = require("fs");

// // Create Sequelize Instance with Connection Pooling
// const sequelize = new Sequelize(
//   process.env.DB_NAME,
//   process.env.DB_USER,
//   process.env.DB_PASS,
//   {
//     host: process.env.DB_HOST,
//     dialect: process.env.DB_DIALECT || "mysql",
//     logging: process.env.NODE_ENV === "development" ? console.log : false, // Logs queries in development
//     pool: {
//       max: 5, // Maximum connections in pool
//       min: 0, // Minimum connections in pool
//       acquire: 30000, // Max time (ms) to acquire a connection
//       idle: 10000, // Max time (ms) a connection can be idle
//     },
//     retry: {
//       max: 5, // Auto-retry connection up to 5 times
//     },

//     dialectOptions: {
//       ssl: {
//         ca: fs.readFileSync(process.env.SSL_CA_FILE),
//         // Optionally, if needed:
//         // rejectUnauthorized: true,
//       },
//     },


//   }
// );

// // Function to Establish Database Connection
// const connectDB = async () => {
//   console.log(process.env.NODE_ENV)
//   try {
//     await sequelize.authenticate();
//     console.log(`✅ MySQL Connected: ${process.env.NODE_ENV} Mode`);

//     // Sync all models (run only in development)
//     if (process.env.NODE_ENV === "development") {
//       await sequelize.sync({ alter: true }); // Use { force: true } to drop & recreate tables
//       console.log("✅ Database Synced (Development Mode)");
//     }
//   } catch (error) {
//     console.error("❌ MySQL Connection Error:", error);
//     process.exit(1); // Exit process if connection fails
//   }
// };

// module.exports = { sequelize, connectDB };


const { Sequelize } = require("sequelize");
const fs = require("fs");

// Replace with the actual path to your downloaded CA certificate file from Aiven
const caCert = fs.readFileSync("C:\\Users\\mjangid\\Downloads\\ca.pem");

const sequelize = new Sequelize("dev2", "avnadmin", "AVNS_8H0i5_Dk-PU2fIRoX8E", {
  host: "mysql-38ec5c79-sears4059-8933.i.aivencloud.com",
  port: 14646,
  dialect: "mysql",
  logging: process.env.NODE_ENV === "development" ? console.log : false,
  pool: {
    max: 5,
    min: 0,
    acquire: 60000,
    idle: 10000,
  },
  dialectOptions: {
    ssl: {
      ca: caCert,
    },
  },
});

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log(`✅ MySQL Connected in ${process.env.NODE_ENV} mode`);

    // Remove automatic sync in development mode to prevent index issues
    // if (process.env.NODE_ENV === "development") {
    //   await sequelize.sync({ alter: true });
    //   console.log("✅ Database Synced (Development Mode)");
    // }
  } catch (error) {
    console.error("❌ MySQL Connection Error:", error);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };

