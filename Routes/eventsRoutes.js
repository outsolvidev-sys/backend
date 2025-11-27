const express = require("express");
const { EmailTracker, EmailEvent } = require("../Models");
const authMiddleware = require("../Middleware/authMiddleware");

const router = express.Router();

// Get events for a specific tracker
router.get("/:trackerId", authMiddleware, async (req, res) => {
  try {
    const { trackerId } = req.params;
    
    console.log(`Fetching events for tracker ID: ${trackerId}`);
    
    // First, verify that the tracker belongs to the authenticated user
    const tracker = await EmailTracker.findOne({
      where: {
        id: trackerId,
        userId: req.user.id
      }
    });
    
    if (!tracker) {
      console.log(`Tracker ID ${trackerId} not found or does not belong to user ${req.user.id}`);
      return res.status(404).json({ error: "Tracker not found" });
    }
    
    // Fetch all events for this tracker
    const events = await EmailEvent.findAll({
      where: {
        trackerId: trackerId
      },
      order: [["timestamp", "DESC"]]
    });
    
    console.log(`Found ${events.length} events for tracker ID ${trackerId}`);
    
    // Format the events
    const formattedEvents = events.map(event => {
      return {
        id: event.id,
        type: event.eventType,
        timestamp: event.timestamp,
        date: new Date(event.timestamp).toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric', 
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }),
        ipAddress: event.ipAddress,
        device: event.device,
        location: event.location,
        userAgent: event.userAgent,
        linkUrl: event.linkUrl
      };
    });
    
    // Return the tracker info along with its events
    res.json({
      tracker: {
        id: tracker.id,
        subject: tracker.emailSubject,
        recipient: {
          name: tracker.recipientName,
          email: tracker.recipientEmail
        },
        sentFrom: tracker.sentFrom,
        sentDate: tracker.sentDate,
        sentDateFormatted: new Date(tracker.sentDate).toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric', 
          year: 'numeric' 
        })
      },
      events: formattedEvents,
      totalEvents: events.length
    });
    
  } catch (error) {
    console.error("Error fetching events for tracker:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router; 