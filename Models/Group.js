// const { DataTypes } = require("sequelize");
// const { sequelize } = require("../Config/db");
// const User = require("./User");

// const Group = sequelize.define(
//   "Group",
//   {
//     id: {
//       type: DataTypes.INTEGER,
//       autoIncrement: true,
//       primaryKey: true,
//     },
//     name: {
//       type: DataTypes.STRING(255),
//       allowNull: false,
//     },
//     manager_name: {
//       type: DataTypes.STRING(255),
//       allowNull: false,
//     },
//     manager_email: {
//       type: DataTypes.STRING(255),
//       allowNull: false,
//     },
//     owner_id: {
//       type: DataTypes.INTEGER,
//       allowNull: false,
//       references: {
//         model: User,
//         key: "id",
//       },
//       onDelete: "CASCADE",
//     },
//   },
//   {
//     timestamps: true,
//     underscored: true,
//     tableName: "groups",
//   }
// );

// // Association: A User owns multiple Groups
// User.hasMany(Group, { foreignKey: "owner_id", onDelete: "CASCADE" });
// Group.belongsTo(User, { foreignKey: "owner_id" });

// module.exports = Group;

const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/db");
const User = require("./User");

const Group = sequelize.define(
  "Group",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    manager_name: {
      type: DataTypes.STRING(255),
      allowNull: false, // ✅ Required Field
      validate: {
        notEmpty: true, // Prevent empty strings
      },
    },
    manager_email: {
      type: DataTypes.STRING(255),
      allowNull: false, // ✅ Required Field
      validate: {
        isEmail: true, // Ensure valid email format
        notEmpty: true,
      },
    },
    owner_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: "id",
      },
      onDelete: "CASCADE",
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      allowNull: false,
      defaultValue: 'active',
    },
  },
  {
    timestamps: true,
    underscored: true,
    tableName: "groups",
  }
);

// Associations
User.hasMany(Group, { foreignKey: "owner_id", onDelete: "CASCADE" });
Group.belongsTo(User, { foreignKey: "owner_id" });

module.exports = Group;


