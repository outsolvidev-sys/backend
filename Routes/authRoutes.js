const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../Models/User");
const sendEmail = require("../utils/sendEmail");
const authMiddleware = require("../Middleware/authMiddleware");
require("dotenv").config();
const EmailVerificationToken = require("../Models/EmailVerificationToken");

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, address_line, city, state, country, zip_code } = req.body;
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name, email, password_hash: hashedPassword, role: 'admin', is_verified: false,
      address_line, city, state, country, zip_code,
    });

    const tokenValue = crypto.randomBytes(64).toString("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await EmailVerificationToken.create({ user_id: user.id, token: tokenValue, expires_at: expiresAt });

    const verifyUrl = `${process.env.BASE_URL}/api/auth/verify-email/${tokenValue}`;
    await sendEmail(email, "Verify Your Email", `<h3>Click the link below to verify your email:</h3><a href="${verifyUrl}">${verifyUrl}</a><br><br> This link will expire in 1 hour.`);

    res.status(201).json({ message: "User registered. Please verify your email." });
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/verify-email/:token", async (req, res) => {
  try {
    const { token } = req.params;
    const tokenRecord = await EmailVerificationToken.findOne({ where: { token } });

    if (!tokenRecord) return res.status(400).json({ message: "Invalid or expired token" });
    if (tokenRecord.used) return res.status(400).json({ message: "Token has already been used" });
    if (new Date() > tokenRecord.expires_at) {
      return res.status(400).json({ message: "Verification link has expired. Please request a new one." });
    }

    const user = await User.findByPk(tokenRecord.user_id);
    user.is_verified = true;
    await user.save();

    tokenRecord.used = true;
    await tokenRecord.save();

    res.json({ message: "Email verified successfully. You can now log in." });
  } catch (error) {
    console.error("Email Verification Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });

    if (!user) return res.status(400).json({ message: "Invalid credentials" });
    if (!user.is_verified) return res.status(401).json({ message: "Email not verified. Please check your inbox." });

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    user.last_login = new Date();
    await user.save();

    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "1h" });

    const formattedUser = {
      firstName: user.name.split(" ")[0] || "",
      lastName: user.name.split(" ")[1] || "",
      access: user.role === "admin" ? "Owner" : user.role.charAt(0).toUpperCase() + user.role.slice(1),
      team: user.GroupMembers?.[0]?.Group?.name || "Management",
      gender: "Male",
      timeZone: "America/NewYork (GMT-5)",
      email: user.email,
      profileImage: "/profile.jpg",
      last_login: user.last_login,
    };

    res.json({ token, message: "Login successful", user: formattedUser });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, { attributes: { exclude: ["password_hash", "emailToken"] } });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    console.error("Profile Fetch Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/resend-verification", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });

    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.is_verified) return res.status(400).json({ message: "User is already verified" });

    await EmailVerificationToken.update({ used: true }, { where: { user_id: user.id } });

    const tokenValue = crypto.randomBytes(64).toString("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await EmailVerificationToken.create({ user_id: user.id, token: tokenValue, expires_at: expiresAt });

    const verifyUrl = `${process.env.BASE_URL}/api/auth/verify-email/${tokenValue}`;
    await sendEmail(email, "New Verification Link", `<h3>Click the link below to verify your email:</h3><a href="${verifyUrl}">${verifyUrl}</a><br><br> This link will expire in 1 hour.`);

    res.json({ message: "A new verification email has been sent." });
  } catch (error) {
    console.error("Resend Verification Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.json({ message: "If that email exists in our system, a password reset link has been sent." });
    }

    const PasswordResetToken = require("../Models/PasswordResetToken");
    await PasswordResetToken.update({ used: true }, { where: { user_id: user.id, used: false } });

    const resetToken = crypto.randomBytes(64).toString("hex");
    await PasswordResetToken.create({
      user_id: user.id,
      token: resetToken,
      expires_at: new Date(Date.now() + 3600000),
      used: false,
    });

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    await sendEmail(email, "Password Reset Request", `<h2>Password Reset</h2><p><a href="${resetUrl}">Reset Password</a></p><p>Expires in 1 hour.</p>`);

    res.json({ message: "If that email exists in our system, a password reset link has been sent." });
  } catch (error) {
    console.error("Forgot Password Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/reset-password", async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) return res.status(400).json({ message: "Token and password required" });
    if (password.length < 6) return res.status(400).json({ message: "Password too short" });

    const PasswordResetToken = require("../Models/PasswordResetToken");
    const { Op } = require("sequelize");

    const resetToken = await PasswordResetToken.findOne({
      where: { token, used: false, expires_at: { [Op.gt]: new Date() } }
    });

    if (!resetToken) return res.status(400).json({ message: "Invalid or expired token" });

    const user = await User.findByPk(resetToken.user_id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const hashedPassword = await bcrypt.hash(password, 10);
    user.password_hash = hashedPassword;
    await user.save();

    resetToken.used = true;
    await resetToken.save();

    res.json({ message: "Password reset successful" });
  } catch (error) {
    console.error("Reset Password Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
