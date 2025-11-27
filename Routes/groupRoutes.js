const express = require("express");
const { Group, GroupMember, User } = require("../Models");
const authMiddleware = require("../Middleware/authMiddleware");

const router = express.Router();

/**
 * @route   POST /api/groups
 * @desc    Create a new group
 */

router.post("/", authMiddleware, async (req, res) => {
    try {
      const { name, manager_name, manager_email } = req.body;
      const ownerId = req.user.id;
  
      // ✅ Validate Required Fields
      if (!name || !manager_name || !manager_email) {
        return res.status(400).json({ message: "All fields are required: name, manager_name, manager_email" });
      }
  
      // ✅ Ensure `manager_email` is a valid email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(manager_email)) {
        return res.status(400).json({ message: "Invalid email format for manager_email" });
      }
  
      // ✅ Create Group
      const group = await Group.create({
        name,
        manager_name,
        manager_email,
        owner_id: ownerId,
      });
  
      // ✅ Add Owner as Admin
      await GroupMember.create({
        group_id: group.id,
        user_id: ownerId,
        role: "admin",
      });
  
      res.status(201).json({ message: "Group created successfully", group });
    } catch (error) {
      console.error("❌ Group Creation Error:", error);
      res.status(500).json({ message: "Server error", error: error.message });
    }
  });

/**
 * @route   GET /api/groups
 * @desc    Get groups the user belongs to
 */

router.get("/", authMiddleware, async (req, res) => {
    try {
      const userId = req.user.id;
  
      // Get all groups where the user is a member
      const groups = await Group.findAll({
        attributes: ['id', 'name', 'manager_name', 'manager_email', 'status'],
        include: [
          {
            model: GroupMember,
            attributes: ['role'],
            include: [
              {
                model: User,
                attributes: ['id', 'name', 'email'],
              },
            ],
          },
        ],
      });
  
      if (!groups.length) {
        return res.status(404).json({ message: "No groups found for this user." });
      }
  
      // Format the response
      const formattedGroups = groups.map(group => ({
        id: group.id,
        name: group.name,
        status: group.status,
        manager: {
          name: group.manager_name,
          email: group.manager_email
        },
        members: group.GroupMembers.map(member => ({
          id: member.User.id,
          name: member.User.name,
          email: member.User.email,
          role: member.role
        }))
      }));
  
      res.json(formattedGroups);
    } catch (error) {
      console.error("Group Fetch Error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });
/**
 * @route   DELETE /api/groups/:id
 * @desc    Delete a group (Admin Only)
 */
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const group = await Group.findByPk(id);
    if (!group) return res.status(404).json({ message: "Group not found" });

    if (group.owner_id !== userId)
      return res.status(403).json({ message: "Unauthorized" });

    await group.destroy();
    res.json({ message: "Group deleted successfully" });
  } catch (error) {
    console.error("Group Deletion Error:", error);
    res.status(500).json({ message: "Server error" });
  }
});


/**
 * @route   GET /api/groups/list
 * @desc    Get list of all groups with ID (Admin Only)
 */
router.get("/list", authMiddleware, async (req, res) => {
    try {
        const userRole = req.user.role;

        if (userRole !== "admin") {
            return res.status(403).json({ message: "Forbidden: Only admins can access this data." });
        }

        const groups = await Group.findAll({
            attributes: ["id", "name"], // ✅ Fetch only ID and Name
        });

        return res.json(groups);
    } catch (error) {
        console.error("Group List Fetch Error:", error);
        res.status(500).json({ message: "Server error" });
    }
});
module.exports = router;
