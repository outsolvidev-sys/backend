const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/db");

const EmailTracker = sequelize.define(
  "EmailTracker",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: "users",
        key: "id",
      },
    },
    trackingId: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      allowNull: false,
      unique: true,
    },
    emailSubject: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    recipientEmail: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    recipientName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    sentFrom: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: "Device or application used to send the email",
    },
    sentDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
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

module.exports = EmailTracker; 