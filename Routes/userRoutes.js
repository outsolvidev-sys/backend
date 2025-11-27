const express = require("express");
const { Op } = require("sequelize");
const { User, GroupMember, Group } = require("../Models");
const authMiddleware = require("../Middleware/authMiddleware");

const router = express.Router();

/**
 * @route   GET /api/users
 * @desc    Get all users (Admins See All, Others See Only Their Group Members)
 */

router.get("/", authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const userRole = req.user.role;
        const today = new Date();
        const inactiveThreshold = new Date(today.setDate(today.getDate() - 15)); // 15 days ago

        let users;

        if (userRole === "admin") {
            // ✅ Admins → Fetch all users
            users = await User.findAll({
                attributes: ["id", "name", "email", "role", "is_verified", "last_login"],
                include: [
                    {
                        model: GroupMember,
                        include: [{ model: Group, attributes: ["name"] }],
                        attributes: ["role"],
                    },
                ],
            });
        } else {
            // ❌ Non-Admins → Fetch only users in their group(s)
            const userGroups = await GroupMember.findAll({
                where: { user_id: userId },
                attributes: ["group_id"],
            });

            const groupIds = userGroups.map((group) => group.group_id);

            if (!groupIds.length) {
                return res.json({ message: "You are not in any groups." });
            }

            users = await User.findAll({
                include: [
                    {
                        model: GroupMember,
                        where: { group_id: groupIds },
                        include: [{ model: Group, attributes: ["name"] }],
                        attributes: ["role"],
                    },
                ],
                attributes: ["id", "name", "email", "role", "is_verified", "last_login"],
                distinct: true,
            });
        }

        const formattedUsers = users.map((user, index) => {
            let status;
            if (!user.is_verified) {
                status = "Invited";
            } else if (!user.last_login || user.last_login < inactiveThreshold) {
                status = "Inactive";
            } else {
                status = "Active";
            }

            return {
                No: index + 1,
                Name: user.name,
                Team: user.GroupMembers.map((gm) => gm.Group.name).join(", ") || "No Team",
                Access: user.role,
                Status: status, // ✅ Standardized Status
                "Last Used": user.last_login || "Never",
            };
        });

        return res.json(formattedUsers);
    } catch (error) {
        console.error("User Fetch Error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

/**
 * @route   GET /api/users/search
 * @desc    Search user by ID or Email (Admins: Any User, Managers/Members: Only in Their Group)
 */
router.get("/search", authMiddleware, async (req, res) => {
    try {
        const { id, email } = req.query;
        const userId = req.user.id;
        const userRole = req.user.role;

        if (!id && !email) {
            return res.status(400).json({ message: "Provide an ID or Email to search." });
        }

        // ✅ Fetch user by ID or Email
        let user = await User.findOne({
            where: {
                [Op.or]: [{ id }, { email }],
            },
            attributes: ["id", "name", "email", "role", "is_verified", "last_login"],
            include: [
                {
                    model: GroupMember,
                    include: [{ model: Group, attributes: ["name"] }],
                    attributes: ["role"],
                },
            ],
        });

        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        // ✅ Admins can access any user
        if (userRole === "admin") {
            return res.json(user);
        }

        // ❌ Managers & Members can only access users in their groups
        const userGroups = await GroupMember.findAll({
            where: { user_id: userId },
            attributes: ["group_id"],
        });

        const groupIds = userGroups.map((group) => group.group_id);

        const isInSameGroup = user.GroupMembers.some((gm) => groupIds.includes(gm.group_id));

        if (!isInSameGroup) {
            return res.status(403).json({ message: "Forbidden: You do not have access to this user." });
        }

        return res.json(user);
    } catch (error) {
        console.error("User Search Error:", error);
        res.status(500).json({ message: "Server error" });
    }
});


/**
 * @route   GET /api/users/emails
 * @desc    Get a list of existing user emails (For Autocomplete)
 */
router.get("/emails", authMiddleware, async (req, res) => {
    try {
        const users = await User.findAll({ attributes: ["email"] });
        const existingEmails = users.map((user) => user.email);

        res.json(existingEmails);
    } catch (error) {
        console.error("User Emails Fetch Error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

router.put("/:id", authMiddleware, async (req, res) => {
    try {
        const { id: userId, role: userRole } = req.user;
        const targetUserId = req.params.id;
        const updates = req.body;

        // Fetch user to be updated
        const userToUpdate = await User.findByPk(targetUserId);
        if (!userToUpdate) {
            return res.status(404).json({ message: "User not found." });
        }

        // Users updating their own profile
        if (userId === parseInt(targetUserId)) {
            const restrictedFields = ["role", "is_verified"];
            restrictedFields.forEach((field) => delete updates[field]); // Prevent modifying restricted fields
            await userToUpdate.update(updates);
            return res.json({ message: "Profile updated successfully.", user: userToUpdate });
        }

        // Admins can update any user
        if (userRole === "admin") {
            await userToUpdate.update(updates);
            return res.json({ message: "User updated successfully.", user: userToUpdate });
        }

        // Managers can only update users in their groups
        if (userRole === "manager") {
            const isGroupMember = await GroupMember.findOne({
                where: { user_id: targetUserId },
                include: [{ model: GroupMember, where: { user_id: userId } }],
            });

            if (!isGroupMember) {
                return res.status(403).json({ message: "Forbidden: You can only update users in your groups." });
            }
        }

        // Apply updates and save
        await userToUpdate.update(updates);
        return res.json({ message: "User updated successfully.", user: userToUpdate });

    } catch (error) {
        console.error("User Update Error:", error.message);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
