// const { DataTypes } = require("sequelize");
// const { sequelize } = require("../Config/db"); // Import Sequelize instance

// const User = sequelize.define(
//   "User",
//   {
//     id: {
//       type: DataTypes.INTEGER,
//       autoIncrement: true,
//       primaryKey: true,
//     },
//     name: {
//       type: DataTypes.STRING(100),
//       allowNull: false,
//     },
//     email: {
//       type: DataTypes.STRING(255),
//       allowNull: false,
//       unique: true,
//     },
//     password_hash: {
//       type: DataTypes.STRING(255),
//       allowNull: false,
//     },
//     is_verified: {
//       type: DataTypes.BOOLEAN,
//       defaultValue: false,
//     },
//     address_line: {
//       type: DataTypes.STRING(255),
//       allowNull: true,
//     },
//     city: {
//       type: DataTypes.STRING(100),
//       allowNull: true,
//     },
//     state: {
//       type: DataTypes.STRING(100),
//       allowNull: true,
//     },
//     country: {
//       type: DataTypes.STRING(100),
//       allowNull: true,
//     },
//     zip_code: {
//       type: DataTypes.STRING(20),
//       allowNull: true,
//     },
//     last_login: {
//       type: DataTypes.DATE,
//       allowNull: true,
//     },
//     created_at: {
//       type: DataTypes.DATE,
//       defaultValue: DataTypes.NOW,
//     },
//     updated_at: {
//       type: DataTypes.DATE,
//       defaultValue: DataTypes.NOW,
//     },
//   },
//   {
//     timestamps: true, // Enables `created_at` and `updated_at`
//     underscored: true, // Matches MySQL column naming
//   }
// );

// module.exports = User;

const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/db"); // Import Sequelize instance

const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM("admin", "manager", "member"),
      allowNull: false,
      defaultValue: "member", // Default role for new users
    },
    is_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    address_line: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    city: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    state: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    gender: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    country: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    zip_code: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    last_login: {
      type: DataTypes.DATE,
      allowNull: true,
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
    timestamps: true, // Enables `created_at` and `updated_at`
    underscored: true, // Matches MySQL column naming
  }
);

module.exports = User;

