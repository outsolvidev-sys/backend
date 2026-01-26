const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/db");
const User = require("./User");

const PasswordResetToken = sequelize.define(
  "PasswordResetToken",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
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
    token: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    used: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    timestamps: true,
    underscored: true,
    tableName: "password_reset_tokens",
  }
);

User.hasMany(PasswordResetToken, {
  foreignKey: "user_id",
  onDelete: "CASCADE",
});
PasswordResetToken.belongsTo(User, { foreignKey: "user_id" });

module.exports = PasswordResetToken;
