const express = require('express');
const router = express.Router();
const emailTrackerController = require('../Controllers/emailTrackerController');
const authMiddleware = require('../Middleware/authMiddleware');

// Public routes (no authentication required)
router.get('/pixel/:trackingId', emailTrackerController.trackPixel);
router.get('/link/:trackingId', emailTrackerController.trackLink);

// Protected routes (authentication required)
router.post('/', authMiddleware, emailTrackerController.createTracker);
router.get('/', authMiddleware, emailTrackerController.getTrackers);
router.get('/stats/overview', authMiddleware, emailTrackerController.getStats);
router.get('/stats/devices', authMiddleware, emailTrackerController.getDeviceDistribution);
router.get('/export', authMiddleware, emailTrackerController.exportData);
router.get('/:id', authMiddleware, emailTrackerController.getTracker);

module.exports = router; 