const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/db");
const User = require("./User");
const Group = require("./Group");

const Invite = sequelize.define(
  "Invite",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
    token: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    inviter_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: "id",
      },
      onDelete: "CASCADE",
    },
    group_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: Group,
        key: "id",
      },
      onDelete: "CASCADE",
    },
    role: {
      type: DataTypes.ENUM("admin", "member"),
      allowNull: false,
      defaultValue: "member",
    },
    status: {
      type: DataTypes.ENUM("pending", "accepted", "expired"),
      allowNull: false,
      defaultValue: "pending",
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    timestamps: true,
    underscored: true,
    tableName: "invites",
  }
);

// Associations
User.hasMany(Invite, { foreignKey: "inviter_id", onDelete: "CASCADE" });
Invite.belongsTo(User, { foreignKey: "inviter_id" });
Group.hasMany(Invite, { foreignKey: "group_id", onDelete: "CASCADE" });
Invite.belongsTo(Group, { foreignKey: "group_id" });

module.exports = Invite;
