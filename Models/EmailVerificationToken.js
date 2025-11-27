const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/db");
const User = require("./User"); // Import User model

const EmailVerificationToken = sequelize.define(
  "EmailVerificationToken",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    user_id: {
      // Foreign Key
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: "id",
      },
      onDelete: "CASCADE",
    },
    token: {
      // Unique token string
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    expires_at: {
      // Expiry time
      type: DataTypes.DATE,
      allowNull: false,
    },
    used: {
      // Whether it was used
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    timestamps: true,
    underscored: true,
    tableName: "email_verification_tokens",
  }
);

// Associate with User Model
User.hasMany(EmailVerificationToken, {
  foreignKey: "user_id",
  onDelete: "CASCADE",
});
EmailVerificationToken.belongsTo(User, { foreignKey: "user_id" });

module.exports = EmailVerificationToken;
