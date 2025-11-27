const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/db");
const User = require("./User");
const Group = require("./Group");

const GroupMember = sequelize.define(
  "GroupMember",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    group_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Group,
        key: "id",
      },
      onDelete: "CASCADE",
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: "id",
      },
      onDelete: "CASCADE",
    },
    role: {
      type: DataTypes.ENUM("admin", "member"),
      allowNull: false,
      defaultValue: "member",
    },
  },
  {
    timestamps: true,
    underscored: true,
    tableName: "group_members",
  }
);

// Associations
Group.hasMany(GroupMember, { foreignKey: "group_id", onDelete: "CASCADE" });
User.hasMany(GroupMember, { foreignKey: "user_id", onDelete: "CASCADE" });
GroupMember.belongsTo(Group, { foreignKey: "group_id" });
GroupMember.belongsTo(User, { foreignKey: "user_id" });

module.exports = GroupMember;
