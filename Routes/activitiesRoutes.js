const express = require("express");
const { Op } = require("sequelize");
const { EmailTracker, EmailEvent, User } = require("../Models");
const authMiddleware = require("../Middleware/authMiddleware");

const router = express.Router();

// Get activities (combined email opens and clicks)
router.get("/", authMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 10, timeFilter = "last90days", search = "" } = req.query;
    
    // Clean up search parameter - remove quotes if present
    const cleanSearch = search.replace(/^"(.*)"$/, '$1').trim();
    
    console.log(`Activities - Received search: "${search}", Cleaned search: "${cleanSearch}"`);
    
    // Calculate date range based on time filter
    const now = new Date();
    let startDate;
    
    switch (timeFilter) {
      case "last7days":
        startDate = new Date();
        startDate.setDate(startDate.getDate() - 7);
        break;
      case "last30days":
        startDate = new Date();
        startDate.setDate(startDate.getDate() - 30);
        break;
      case "last90days":
        startDate = new Date();
        startDate.setDate(startDate.getDate() - 90);
        break;
      default:
        startDate = new Date();
        startDate.setDate(startDate.getDate() - 90);
    }
    
    console.log(`Activities - Date filter: ${timeFilter}, Start date: ${startDate.toISOString()}`);
    console.log(`Activities - User ID: ${req.user.id}`);
    
    // Build where clause
    const whereClause = { 
      userId: req.user.id,
      sentDate: { [Op.gte]: startDate }
    };
    
    // Add search if provided and not empty
    if (cleanSearch !== '') {
      whereClause[Op.or] = [
        { emailSubject: { [Op.like]: `%${cleanSearch}%` } },
        { recipientEmail: { [Op.like]: `%${cleanSearch}%` } },
        { recipientName: { [Op.like]: `%${cleanSearch}%` } }
      ];
    }
    
    console.log("Activities - Query parameters:", { page, limit, timeFilter, cleanSearch, userId: req.user.id });
    
    // Calculate pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    
    // Get trackers with their events
    const { count, rows: trackers } = await EmailTracker.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: EmailEvent,
          as: "events",
          required: false
        }
      ],
      order: [["sentDate", "DESC"]],
      limit: parseInt(limit),
      offset: offset,
      distinct: true
    });
    
    console.log(`Activities - Found ${count} total trackers, returning ${trackers.length} for page ${page}`);
    
    // Format activities
    const activities = trackers.map(tracker => {
      // Count opens and clicks
      const events = tracker.events || [];
      const openCount = events.filter(event => event.eventType === "opened").length;
      const clickCount = events.filter(event => event.eventType === "clicked").length;
      
      // Get the most recent event
      const sortedEvents = [...events].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      const latestEvent = sortedEvents.length > 0 ? sortedEvents[0] : null;
      
      // Determine action and description
      let action, description;
      if (clickCount > 0) {
        action = "clicked mail";
        description = `Email was sent to ${tracker.recipientName} on ${new Date(tracker.sentDate).toLocaleDateString()} from ${tracker.sentFrom} and was clicked`;
      } else if (openCount > 0) {
        action = "opened mail";
        description = `Email was sent to ${tracker.recipientName} on ${new Date(tracker.sentDate).toLocaleDateString()} from ${tracker.sentFrom} and was opened`;
      } else {
        action = "sent mail";
        description = `Email was sent to ${tracker.recipientName} on ${new Date(tracker.sentDate).toLocaleDateString()} from ${tracker.sentFrom}`;
      }
      
      return {
        id: tracker.id,
        name: tracker.recipientName,
        email: tracker.recipientEmail,
        action,
        subject: tracker.emailSubject,
        description,
        date: new Date(tracker.sentDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        timestamp: latestEvent ? latestEvent.timestamp : tracker.sentDate,
        openCount,
        clickCount
      };
    });
    
    // Sort by timestamp (most recent first)
    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    res.json({
      activities,
      totalPages: Math.ceil(count / parseInt(limit)),
      currentPage: parseInt(page),
      totalCount: count
    });
    
  } catch (error) {
    console.error("Error fetching activities:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get events for a specific tracker
router.get("/events/:trackerId", authMiddleware, async (req, res) => {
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

// Export activities
router.get("/export", authMiddleware, async (req, res) => {
  try {
    const { format = "csv", timeFilter = "last90days", search = "" } = req.query;
    
    // Clean up search parameter - remove quotes if present
    const cleanSearch = search.replace(/^"(.*)"$/, '$1').trim();
    
    console.log(`Export - Received search: "${search}", Cleaned search: "${cleanSearch}"`);
    
    // Calculate date range based on time filter
    const now = new Date();
    let startDate;
    
    switch (timeFilter) {
      case "last7days":
        startDate = new Date();
        startDate.setDate(startDate.getDate() - 7);
        break;
      case "last30days":
        startDate = new Date();
        startDate.setDate(startDate.getDate() - 30);
        break;
      case "last90days":
        startDate = new Date();
        startDate.setDate(startDate.getDate() - 90);
        break;
      default:
        startDate = new Date();
        startDate.setDate(startDate.getDate() - 90);
    }
    
    console.log(`Export - Date filter: ${timeFilter}, Start date: ${startDate.toISOString()}`);
    
    // Build where clause
    const whereClause = { 
      userId: req.user.id,
      sentDate: { [Op.gte]: startDate }
    };
    
    // Add search if provided and not empty
    if (cleanSearch !== '') {
      whereClause[Op.or] = [
        { emailSubject: { [Op.like]: `%${cleanSearch}%` } },
        { recipientEmail: { [Op.like]: `%${cleanSearch}%` } },
        { recipientName: { [Op.like]: `%${cleanSearch}%` } }
      ];
    }
    
    console.log("Export - Query parameters:", { format, timeFilter, cleanSearch, userId: req.user.id });
    
    // Get all trackers with their events
    const trackers = await EmailTracker.findAll({
      where: whereClause,
      include: [
        {
          model: EmailEvent,
          as: "events"
        }
      ],
      order: [["sentDate", "DESC"]]
    });
    
    console.log(`Export - Found ${trackers.length} trackers for user ${req.user.id}`);
    
    // Format activities
    const activities = trackers.map(tracker => {
      // Count opens and clicks
      const events = tracker.events || [];
      const openCount = events.filter(event => event.eventType === "opened").length;
      const clickCount = events.filter(event => event.eventType === "clicked").length;
      
      // Get the most recent event
      const sortedEvents = [...events].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      const latestEvent = sortedEvents.length > 0 ? sortedEvents[0] : null;
      
      // Determine action and description
      let action, description;
      if (clickCount > 0) {
        action = "clicked mail";
        description = `Email was sent to ${tracker.recipientName} on ${new Date(tracker.sentDate).toLocaleDateString()} from ${tracker.sentFrom} and was clicked`;
      } else if (openCount > 0) {
        action = "opened mail";
        description = `Email was sent to ${tracker.recipientName} on ${new Date(tracker.sentDate).toLocaleDateString()} from ${tracker.sentFrom} and was opened`;
      } else {
        action = "sent mail";
        description = `Email was sent to ${tracker.recipientName} on ${new Date(tracker.sentDate).toLocaleDateString()} from ${tracker.sentFrom}`;
      }
      
      return {
        id: tracker.id,
        name: tracker.recipientName,
        email: tracker.recipientEmail,
        action,
        subject: tracker.emailSubject,
        description,
        date: new Date(tracker.sentDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        timestamp: latestEvent ? latestEvent.timestamp : tracker.sentDate,
        openCount,
        clickCount
      };
    });
    
    // Sort by timestamp (most recent first)
    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    // Generate CSV or JSON
    if (format === "csv") {
      const csvHeader = "ID,Recipient Name,Recipient Email,Action,Subject,Description,Date,Open Count,Click Count\n";
      const csvRows = activities.map(activity => 
        `${activity.id},"${activity.name}","${activity.email}","${activity.action}","${activity.subject}","${activity.description}","${activity.date}",${activity.openCount},${activity.clickCount}`
      );
      const csvContent = csvHeader + csvRows.join("\n");
      
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename=activities-${timeFilter}.csv`);
      res.send(csvContent);
    } else {
      res.json({ activities });
    }
    
  } catch (error) {
    console.error("Error exporting activities:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;