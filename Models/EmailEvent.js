const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/db");

const EmailEvent = sequelize.define(
  "EmailEvent",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    trackerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "email_trackers",
        key: "id",
      },
    },
    eventType: {
      type: DataTypes.ENUM("opened", "clicked"),
      allowNull: false,
      defaultValue: "opened",
    },
    timestamp: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    ipAddress: {
      type: DataTypes.STRING(45),
      allowNull: true,
    },
    userAgent: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    device: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    location: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    linkUrl: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: "URL of the link clicked (for click events only)",
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    timestamps: true,
    underscored: true,
  }
);

module.exports = EmailEvent; 