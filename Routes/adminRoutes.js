/**
 * Admin Routes
 *
 * Defines all admin-only API endpoints for managing users, groups, and email trackers.
 * All routes are protected by authMiddleware + adminMiddleware.
 */

const express = require('express');
const router = express.Router();
const adminController = require('../Controllers/adminController');
const authMiddleware = require('../Middleware/authMiddleware');
const adminMiddleware = require('../Middleware/adminMiddleware');

// Apply authentication and admin authorization to all routes
router.use(authMiddleware);
router.use(adminMiddleware);

// ==================== USER MANAGEMENT ROUTES ====================

// GET /api/admin/users - List all users with pagination and filters
router.get('/users', adminController.getAllUsers);

// GET /api/admin/users/:id - Get specific user by ID
router.get('/users/:id', adminController.getUserById);

// PUT /api/admin/users/:id - Update user details
router.put('/users/:id', adminController.updateUser);

// DELETE /api/admin/users/:id - Delete user
router.delete('/users/:id', adminController.deleteUser);

// ==================== GROUP MANAGEMENT ROUTES ====================

// GET /api/admin/groups - List all groups with pagination
router.get('/groups', adminController.getAllGroups);

// GET /api/admin/groups/:id - Get specific group by ID
router.get('/groups/:id', adminController.getGroupById);

// PUT /api/admin/groups/:id - Update group details
router.put('/groups/:id', adminController.updateGroup);

// DELETE /api/admin/groups/:id - Delete group
router.delete('/groups/:id', adminController.deleteGroup);

// ==================== EMAIL TRACKER ROUTES ====================

// GET /api/admin/trackers - List all email trackers
router.get('/trackers', adminController.getAllTrackers);

// DELETE /api/admin/trackers/:id - Delete email tracker
router.delete('/trackers/:id', adminController.deleteTracker);

// ==================== SYSTEM STATISTICS ROUTES ====================

// GET /api/admin/stats - Get system-wide statistics
router.get('/stats', adminController.getSystemStats);

module.exports = router;
