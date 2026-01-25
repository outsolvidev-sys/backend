/**
 * Admin Controller
 *
 * Handles all admin-only operations for managing users, groups, and email trackers.
 * All functions assume the user has been authenticated and authorized as admin.
 */

const { sequelize } = require('../Config/db');
const User = require('../Models/User');
// const Group = require('../Models/Group'); // Not implemented
// const GroupMember = require('../Models/GroupMember'); // Not implemented
const EmailTracker = require('../Models/EmailTracker');
const EmailEvent = require('../Models/EmailEvent');
// const Invite = require('../Models/Invite'); // Not implemented
const EmailVerificationToken = require('../Models/EmailVerificationToken');
const { Op } = require('sequelize');

// ==================== USER MANAGEMENT ====================

/**
 * GET /api/admin/users
 * List all users with pagination, search, and role filtering
 */
exports.getAllUsers = async (req, res) => {
  try {
    const { page = 0, size = 10, search = '', role = '' } = req.query;
    const offset = parseInt(page) * parseInt(size);
    const limit = parseInt(size);

    // Build query conditions
    const whereClause = {};

    // Search by name or email
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }

    // Filter by role
    if (role) {
      whereClause.role = role;
    }

    // Fetch users with counts
    const { count, rows: users } = await User.findAndCountAll({
      where: whereClause,
      attributes: ['id', 'name', 'email', 'role', 'is_verified', 'last_login', 'created_at', 'updated_at'],
      offset,
      limit,
      order: [['created_at', 'DESC']]
    });

    // Calculate pagination info
    const totalPages = Math.ceil(count / limit);

    res.json({
      success: true,
      content: users,
      pageable: {
        pageNumber: parseInt(page),
        pageSize: limit,
        totalElements: count,
        totalPages
      }
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: error.message
    });
  }
};

/**
 * GET /api/admin/users/:id
 * Get specific user by ID
 */
exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id, {
      attributes: ['id', 'name', 'email', 'role', 'is_verified', 'last_login', 'created_at', 'updated_at']
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user',
      error: error.message
    });
  }
};

/**
 * PUT /api/admin/users/:id
 * Update user details (name, email, role, is_verified)
 */
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Find the target user
    const targetUser = await User.findByPk(id);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Security check: Prevent admin from demoting themselves
    if (req.user.id === targetUser.id && updates.role && updates.role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot demote yourself from admin role'
      });
    }

    // Validate email format if email is being updated
    if (updates.email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(updates.email)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid email format'
        });
      }

      // Check if email is already taken by another user
      const existingUser = await User.findOne({
        where: {
          email: updates.email,
          id: { [Op.ne]: id }
        }
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email already in use by another user'
        });
      }
    }

    // Validate role if being updated
    if (updates.role && !['admin', 'manager', 'member'].includes(updates.role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be admin, manager, or member'
      });
    }

    // Update user
    await targetUser.update(updates);

    res.json({
      success: true,
      message: 'User updated successfully',
      data: {
        id: targetUser.id,
        name: targetUser.name,
        email: targetUser.email,
        role: targetUser.role,
        is_verified: targetUser.is_verified
      }
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user',
      error: error.message
    });
  }
};

/**
 * DELETE /api/admin/users/:id
 * Delete user and cascade delete related data
 */
exports.deleteUser = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { id } = req.params;
    const userId = parseInt(id);

    // Prevent self-deletion
    if (req.user.id === userId) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'Cannot delete yourself'
      });
    }

    // Find the user
    const user = await User.findByPk(userId);
    if (!user) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Groups feature not implemented - skip group ownership check

    // Delete related data in transaction
    // 1. Delete email events (via trackers cascade)
    const trackers = await EmailTracker.findAll({ where: { userId }, transaction });
    for (const tracker of trackers) {
      await EmailEvent.destroy({ where: { trackerId: tracker.id }, transaction });
    }

    // 2. Delete email trackers
    await EmailTracker.destroy({ where: { userId }, transaction });

    // 3. Delete group memberships - skip, groups not implemented
    // await GroupMember.destroy({ where: { user_id: userId }, transaction });

    // 4. Delete email verification tokens
    await EmailVerificationToken.destroy({ where: { user_id: userId }, transaction });

    // 5. Delete user
    await User.destroy({ where: { id: userId }, transaction });

    await transaction.commit();

    res.json({
      success: true,
      message: `User "${user.name}" deleted successfully`
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user',
      error: error.message
    });
  }
};

// ==================== GROUP MANAGEMENT ====================
// Note: Group management is not implemented yet

/**
 * GET /api/admin/groups
 * List all groups with member counts and pagination
 */
exports.getAllGroups = async (req, res) => {
  const { page = 0, size = 10 } = req.query;
  res.json({
    success: true,
    content: [],
    pageable: {
      pageNumber: parseInt(page),
      pageSize: parseInt(size),
      totalElements: 0,
      totalPages: 0
    }
  });
};

/**
 * GET /api/admin/groups/:id
 * Get specific group by ID
 */
exports.getGroupById = async (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Group feature not implemented'
  });
};

/**
 * PUT /api/admin/groups/:id
 * Update group details
 */
exports.updateGroup = async (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Group feature not implemented'
  });
};

/**
 * DELETE /api/admin/groups/:id
 * Delete group and all members
 */
exports.deleteGroup = async (req, res) => {
  res.status(501).json({
    success: false,
    message: 'Group feature not implemented'
  });
};

// ==================== EMAIL TRACKER MANAGEMENT ====================

/**
 * GET /api/admin/trackers
 * List all email trackers across all users
 */
exports.getAllTrackers = async (req, res) => {
  try {
    const { page = 0, size = 10, search = '' } = req.query;
    const offset = parseInt(page) * parseInt(size);
    const limit = parseInt(size);

    // Build query conditions
    const whereClause = {};
    if (search) {
      whereClause[Op.or] = [
        { emailSubject: { [Op.like]: `%${search}%` } },
        { recipientEmail: { [Op.like]: `%${search}%` } }
      ];
    }

    // Fetch trackers
    const { count, rows: trackers } = await EmailTracker.findAndCountAll({
      where: whereClause,
      attributes: [
        'id',
        'trackingId',
        'emailSubject',
        'recipientEmail',
        'recipientName',
        'sentFrom',
        'sentDate',
        'created_at'
      ],
      include: [
        {
          model: User,
          attributes: ['id', 'name', 'email']
        }
      ],
      offset,
      limit,
      order: [['sentDate', 'DESC']]
    });

    // Get event counts for each tracker
    const trackersWithCounts = await Promise.all(
      trackers.map(async (tracker) => {
        const eventCounts = await EmailEvent.findAll({
          where: { trackerId: tracker.id },
          attributes: [
            'eventType',
            [sequelize.fn('COUNT', sequelize.col('id')), 'count']
          ],
          group: ['eventType']
        });

        const counts = {
          opened: 0,
          clicked: 0
        };

        eventCounts.forEach(ec => {
          counts[ec.eventType] = ec.dataValues.count;
        });

        return {
          ...tracker.toJSON(),
          eventCounts: counts
        };
      })
    );

    // Calculate pagination info
    const totalPages = Math.ceil(count / limit);

    res.json({
      success: true,
      content: trackersWithCounts,
      pageable: {
        pageNumber: parseInt(page),
        pageSize: limit,
        totalElements: count,
        totalPages
      }
    });
  } catch (error) {
    console.error('Error fetching trackers:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch trackers',
      error: error.message
    });
  }
};

/**
 * DELETE /api/admin/trackers/:id
 * Delete email tracker and all associated events
 */
exports.deleteTracker = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { id } = req.params;

    const tracker = await EmailTracker.findByPk(id);
    if (!tracker) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        message: 'Tracker not found'
      });
    }

    // Delete events first
    await EmailEvent.destroy({ where: { trackerId: id }, transaction });

    // Delete tracker
    await EmailTracker.destroy({ where: { id }, transaction });

    await transaction.commit();

    res.json({
      success: true,
      message: 'Tracker deleted successfully'
    });
  } catch (error) {
    await transaction.rollback();
    console.error('Error deleting tracker:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete tracker',
      error: error.message
    });
  }
};

// ==================== SYSTEM STATISTICS ====================

/**
 * GET /api/admin/stats
 * Get system-wide statistics
 */
exports.getSystemStats = async (req, res) => {
  try {
    // Get total counts
    const totalUsers = await User.count();
    const totalGroups = 0; // Groups feature not implemented yet
    const totalEmailsSent = await EmailTracker.count();
    const totalEventsTracked = await EmailEvent.count();

    // Get active users (logged in within last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const activeUsers = await User.count({
      where: {
        is_verified: true,
        last_login: { [Op.gte]: thirtyDaysAgo }
      }
    });

    // Get users by role
    const usersByRole = await User.findAll({
      attributes: [
        'role',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['role']
    });

    const roleStats = {
      admin: 0,
      manager: 0,
      member: 0
    };

    usersByRole.forEach(stat => {
      roleStats[stat.role] = parseInt(stat.dataValues.count);
    });

    // Get recent signups (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentSignups = await User.count({
      where: { created_at: { [Op.gte]: sevenDaysAgo } }
    });

    // Get verified vs unverified counts
    const verifiedUsers = await User.count({ where: { is_verified: true } });
    const unverifiedUsers = totalUsers - verifiedUsers;

    res.json({
      success: true,
      data: {
        totalUsers,
        totalGroups,
        totalEmailsSent,
        totalEventsTracked,
        activeUsers,
        verifiedUsers,
        unverifiedUsers,
        recentSignups,
        usersByRole: roleStats
      }
    });
  } catch (error) {
    console.error('Error fetching system stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch system statistics',
      error: error.message
    });
  }
};

module.exports = exports;
