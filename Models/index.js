const { sequelize } = require("../Config/db");

const User = require("./User");
const EmailVerificationToken = require("./EmailVerificationToken");
const Group = require("./Group");
const GroupMember = require("./GroupMember");
const Invite = require("./Invite");
const EmailTracker = require("./EmailTracker");
const EmailEvent = require("./EmailEvent");

// Define relationships
User.hasMany(EmailTracker, { foreignKey: "userId", as: "emailTrackers" });
EmailTracker.belongsTo(User, { foreignKey: "userId" });

EmailTracker.hasMany(EmailEvent, { foreignKey: "trackerId", as: "events" });
EmailEvent.belongsTo(EmailTracker, { foreignKey: "trackerId" });

// Sync all models with database
const syncDatabase = async () => {
  try {
    await sequelize.sync({ alter: true }); // Automatically updates schema
    console.log("Database synchronized successfully.");
  } catch (error) {
    console.error("Database synchronization failed:", error);
  }
};

module.exports = { 
  User, 
  EmailVerificationToken, 
  Group, 
  GroupMember, 
  Invite, 
  EmailTracker,
  EmailEvent,
  syncDatabase 
};
