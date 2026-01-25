const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/User");
const sendEmail = require("../utils/sendEmail");
const authMiddleware = require("../Middleware/authMiddleware");
require("dotenv").config();
const EmailVerificationToken = require("../Models/EmailVerificationToken");

const router = express.Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user with email verification
 */

router.post("/register", async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      address_line,
      city,
      state,
      country,
      zip_code,
    } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser)
      return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password_hash: hashedPassword,
      role: 'admin',
      is_verified: false,
      address_line,
      city,
      state,
      country,
      zip_code,
    });

    // Generate a new email verification token
    const tokenValue = crypto.randomBytes(64).toString("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour expiry

    await EmailVerificationToken.create({
      user_id: user.id,
      token: tokenValue,
      expires_at: expiresAt,
    });

    // Send verification email
    const verifyUrl = `${process.env.BASE_URL}/api/auth/verify-email/${tokenValue}`;
    //const verifyUrl = `http://localhost:3000/verify-email/${tokenValue}`;
    //const verifyUrl = `https://dancing-pithivier-141352.netlify.app/verify-email/${tokenValue}`;
    await sendEmail(
      email,
      "Verify Your Email",
      `<h3>Click the link below to verify your email:</h3><a href="${verifyUrl}">${verifyUrl}</a><br><br> This link will expire in 1 hour.`,
      "onboarding" // Use onboarding email address
    );

    res
      .status(201)
      .json({ message: "User registered. Please verify your email." });
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * @route   GET /api/auth/verify-email/:token
 * @desc    Verify user email
 */

router.get("/verify-email/:token", async (req, res) => {
  try {
    const { token } = req.params;

    const tokenRecord = await EmailVerificationToken.findOne({
      where: { token },
    });

    if (!tokenRecord)
      return res.status(400).json({ message: "Invalid or expired token" });

    if (tokenRecord.used)
      return res.status(400).json({ message: "Token has already been used" });

    // Check if token has expired
    if (new Date() > tokenRecord.expires_at) {
      return res.status(400).json({
        message: "Verification link has expired. Please request a new one.",
      });
    }

    // Mark user as verified
    const user = await User.findByPk(tokenRecord.user_id);
    user.is_verified = true;
    await user.save();

    // Mark token as used
    tokenRecord.used = true;
    await tokenRecord.save();

    res.json({ message: "Email verified successfully. You can now log in." });
  } catch (error) {
    console.error("Email Verification Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * @route   POST /api/auth/login
 * @desc    User login and generate JWT token
 */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });

    if (!user) return res.status(400).json({ message: "Invalid credentials" });
    if (!user.is_verified)
      return res
        .status(401)
        .json({ message: "Email not verified. Please check your inbox." });

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    // Update last_login timestamp
    user.last_login = new Date();
    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // Simulated data mapping (modify as needed)
    const formattedUser = {
      firstName: user.name.split(" ")[0] || "",
      lastName: user.name.split(" ")[1] || "",
      access: user.role === "admin" ? "Owner" : user.role.charAt(0).toUpperCase() + user.role.slice(1),
      team: user.GroupMembers?.[0]?.Group?.name || "Management",
      gender: "Male", // You might need to add a gender field in DB
      timeZone: "America/NewYork (GMT-5)", // You might want to store user timezone in DB
      email: user.email,
      profileImage: "/profile.jpg", // Ideally, fetch from DB if available
      last_login:user.last_login,
    };

    res.json({
      token,
      message: "Login successful",
      user: formattedUser,
      // {
      //   id: user.id,
      //   name: user.name,
      //   email: user.email,
      //   address_line: user.address_line,
      //   city: user.city,
      //   state: user.state,
      //   country: user.country,
      //   zip_code: user.zip_code,
      //   last_login: user.last_login,
      // },
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * @route   GET /api/auth/profile
 * @desc    Get user profile (Protected route)
 */
router.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ["password_hash", "emailToken"] },
    });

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
    if (user.is_verified)
      return res.status(400).json({ message: "User is already verified" });

    // Invalidate all previous tokens
    await EmailVerificationToken.update(
      { used: true },
      { where: { user_id: user.id } }
    );

    // Generate new token
    const tokenValue = crypto.randomBytes(64).toString("hex");
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour expiry

    await EmailVerificationToken.create({
      user_id: user.id,
      token: tokenValue,
      expires_at: expiresAt,
    });

    const verifyUrl = `${process.env.BASE_URL}/api/auth/verify-email/${tokenValue}`;
    //const verifyUrl = `http://localhost:3000/verify-email/${tokenValue}`;
    //const verifyUrl = `https://dancing-pithivier-141352.netlify.app/verify-email/${tokenValue}`;
    await sendEmail(
      email,
      "New Verification Link",
      `<h3>Click the link below to verify your email:</h3><a href="${verifyUrl}">${verifyUrl}</a><br><br> This link will expire in 1 hour.`,
      "onboarding" // Use onboarding email address
    );

    res.json({ message: "A new verification email has been sent." });
  } catch (error) {
    console.error("Resend Verification Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
