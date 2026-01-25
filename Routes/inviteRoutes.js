const express = require("express");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { Invite, GroupMember, Group, User } = require("../Models");
const sendEmail = require("../utils/sendEmail");
const authMiddleware = require("../Middleware/authMiddleware");

const router = express.Router();

/**
 * @route   POST /api/groups/invite
 * @desc    Send an invite to a user
 */

router.post("/", authMiddleware, async (req, res) => {
    try {
      const { email, groupId, role } = req.body;
      const inviterId = req.user.id;
  
      if (!email || !groupId || !role) {
        return res.status(400).json({ message: "Missing required fields" });
      }
  
      const group = await Group.findByPk(groupId);
      if (!group) {
        return res.status(404).json({ message: "Group not found" });
      }
  
      // Check if an invite already exists for this email and group
      const existingInvite = await Invite.findOne({ where: { email, group_id: groupId } });
      if (existingInvite) {
        return res.status(409).json({ message: "An invite already exists for this email in the group" });
      }
  
      // Generate unique token
      const token = crypto.randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24-hour expiry
  
      const newInvite = await Invite.create({
        email,
        token,
        inviter_id: inviterId,
        group_id: groupId,
        role,
        expires_at: expiresAt,
      });
  
     const inviteLink = `${process.env.BASE_URL}/signup?token=${token}`;
      //const inviteLink = `https://dancing-pithivier-141352.netlify.app/signup?token=${token}`;
  
      await sendEmail(
        email,
        `Invitation to join ${group.name}`,
        `<p>You have been invited to join <strong>${group.name}</strong> managed by <strong>${group.manager_name}</strong> (<strong>${group.manager_email}</strong>).</p>
         <p>Click the link below to accept the invitation:</p>
         <a href="${inviteLink}">${inviteLink}</a>`,
        "invitation" // Use invitation email address
      );
  
      res.json({ message: "Invite sent successfully!", inviteId: newInvite.id });
  
    } catch (error) {
      console.error("Invite Error:", error);
  
      if (error.name === "SequelizeValidationError") {
        return res.status(400).json({ message: "Invalid data", errors: error.errors.map(err => err.message) });
      }
  
      if (error.name === "SequelizeDatabaseError") {
        return res.status(500).json({ message: "Database error", details: error.message });
      }
  
      res.status(500).json({ message: "Server error" });
    }
  });

/**
 * @route   GET /api/groups/invite/validate
 * @desc    Validate invite token
 */
router.get("/validate", async (req, res) => {
  try {
    const { token } = req.query;

    const invite = await Invite.findOne({ where: { token, status: "pending" } });
    if (!invite) return res.status(400).json({ message: "Invalid or expired invite" });

    const group = await Group.findByPk(invite.group_id);
    if (!group) return res.status(404).json({ message: "Group not found" });

    res.json({
      email: invite.email,
      groupId: invite.group_id,
      role: invite.role,
      manager_name: group.manager_name,
      manager_email: group.manager_email,
      group_name: group.name,
    });
  } catch (error) {
    console.error("Invite Validation Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});


router.post("/signup", async (req, res) => {
    try {
      const { token, password, name } = req.body;
  
      // Check if invite exists and is pending
      const invite = await Invite.findOne({ where: { token, status: "pending" } });
      if (!invite) return res.status(400).json({ message: "Invalid or expired invite" });
  
      const hashedPassword = await bcrypt.hash(password, 10);
  
      // Create user (SKIP email verification for invited users)
      const user = await User.create({
        name,
        email: invite.email, // Pre-filled email from invite
        password_hash: hashedPassword,
        role : invite.role,
        is_verified: true, // ✅ Automatically verified
      });
  
      // Add user to the group
      await GroupMember.create({
        group_id: invite.group_id,
        user_id: user.id,
        role: invite.role,
      });
  
      // Mark invite as accepted
      await invite.update({ status: "accepted" });
  
      res.json({ message: "Signup successful! You have been added to the group." });
    } catch (error) {
      console.error("Signup Error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });
  

module.exports = router; // ✅ Make sure to export the router
