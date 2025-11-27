const express = require("express");
const router = express.Router();
const { EmailTracker, EmailEvent, User } = require("../Models");
const authMiddleware = require("../Middleware/authMiddleware");
const { Op, Sequelize, literal } = require("sequelize");

// Get email statistics overview
router.get("/stats/overview", authMiddleware, async (req, res) => {
  try {
    const { timeFilter = "last90days" } = req.query;
    const userId = req.user.id;
    
    console.log(`Getting email statistics overview for user ${userId} with timeFilter: ${timeFilter}`);
    
    // Calculate date ranges for current period and previous period
    const now = new Date();
    let currentStartDate, previousStartDate, periodLength;
    
    switch (timeFilter) {
      case "last7days":
        currentStartDate = new Date(now);
        currentStartDate.setDate(currentStartDate.getDate() - 7);
        previousStartDate = new Date(currentStartDate);
        previousStartDate.setDate(previousStartDate.getDate() - 7);
        periodLength = 7;
        break;
      case "last30days":
        currentStartDate = new Date(now);
        currentStartDate.setDate(currentStartDate.getDate() - 30);
        previousStartDate = new Date(currentStartDate);
        previousStartDate.setDate(previousStartDate.getDate() - 30);
        periodLength = 30;
        break;
      case "last90days":
      default:
        currentStartDate = new Date(now);
        currentStartDate.setDate(currentStartDate.getDate() - 90);
        previousStartDate = new Date(currentStartDate);
        previousStartDate.setDate(previousStartDate.getDate() - 90);
        periodLength = 90;
        break;
    }
    
    console.log(`Current period: ${currentStartDate.toISOString()} to ${now.toISOString()}`);
    console.log(`Previous period: ${previousStartDate.toISOString()} to ${currentStartDate.toISOString()}`);
    
    // Get email sent count for current period
    const currentEmailsSent = await EmailTracker.count({
      where: {
        userId: userId,
        sentDate: {
          [Op.gte]: currentStartDate,
          [Op.lte]: now
        }
      }
    });
    
    // Get email sent count for previous period
    const previousEmailsSent = await EmailTracker.count({
      where: {
        userId: userId,
        sentDate: {
          [Op.gte]: previousStartDate,
          [Op.lt]: currentStartDate
        }
      }
    });
    
    // Get opened emails count for current period
    const currentOpenedEmails = await EmailTracker.count({
      where: {
        userId: userId,
        sentDate: {
          [Op.gte]: currentStartDate,
          [Op.lte]: now
        }
      },
      include: [{
        model: EmailEvent,
        as: 'events',
        where: {
          eventType: 'opened'
        },
        required: true
      }]
    });
    
    // Get opened emails count for previous period
    const previousOpenedEmails = await EmailTracker.count({
      where: {
        userId: userId,
        sentDate: {
          [Op.gte]: previousStartDate,
          [Op.lt]: currentStartDate
        }
      },
      include: [{
        model: EmailEvent,
        as: 'events',
        where: {
          eventType: 'opened'
        },
        required: true
      }]
    });
    
    // Get clicked emails count for current period
    const currentClickedEmails = await EmailTracker.count({
      where: {
        userId: userId,
        sentDate: {
          [Op.gte]: currentStartDate,
          [Op.lte]: now
        }
      },
      include: [{
        model: EmailEvent,
        as: 'events',
        where: {
          eventType: 'clicked'
        },
        required: true
      }]
    });
    
    // Get clicked emails count for previous period
    const previousClickedEmails = await EmailTracker.count({
      where: {
        userId: userId,
        sentDate: {
          [Op.gte]: previousStartDate,
          [Op.lt]: currentStartDate
        }
      },
      include: [{
        model: EmailEvent,
        as: 'events',
        where: {
          eventType: 'clicked'
        },
        required: true
      }]
    });
    
    // Calculate percentage changes
    const emailsSentChange = previousEmailsSent === 0 
      ? 100 
      : Math.round(((currentEmailsSent - previousEmailsSent) / previousEmailsSent) * 100 * 10) / 10;
    
    const emailsOpenedChange = previousOpenedEmails === 0 
      ? 100 
      : Math.round(((currentOpenedEmails - previousOpenedEmails) / previousOpenedEmails) * 100 * 10) / 10;
    
    const linksClickedChange = previousClickedEmails === 0 
      ? 100 
      : Math.round(((currentClickedEmails - previousClickedEmails) / previousClickedEmails) * 100 * 10) / 10;
    
    // Format values
    const formatValue = (value) => {
      if (value >= 1000000) {
        return (value / 1000000).toFixed(1) + 'M';
      } else if (value >= 1000) {
        return (value / 1000).toFixed(1) + 'k';
      } else {
        return value.toString();
      }
    };
    
    // Prepare response
    const response = {
      success: true,
      timeFilter,
      data: {
        emailsSent: {
          value: currentEmailsSent,
          formattedValue: formatValue(currentEmailsSent),
          change: emailsSentChange,
          trend: emailsSentChange >= 0 ? "up" : "down"
        },
        emailsOpened: {
          value: currentOpenedEmails,
          formattedValue: formatValue(currentOpenedEmails),
          change: emailsOpenedChange,
          trend: emailsOpenedChange >= 0 ? "up" : "down"
        },
        linksClicked: {
          value: currentClickedEmails,
          formattedValue: formatValue(currentClickedEmails),
          change: linksClickedChange,
          trend: linksClickedChange >= 0 ? "up" : "down"
        }
      }
    };
    
    console.log(`Statistics overview response:`, response);
    
    res.json(response);
    
  } catch (error) {
    console.error("Error getting email statistics overview:", error);
    res.status(500).json({ 
      success: false, 
      error: "Internal server error" 
    });
  }
});

// Get email statistics
router.get("/stats", authMiddleware, async (req, res) => {
  try {
    const { timeRange = "7d" } = req.query;
    
    // Calculate date range
    const now = new Date();
    let startDate, previousStartDate;
    
    switch (timeRange) {
      case "7d":
        startDate = new Date(now.setDate(now.getDate() - 7));
        previousStartDate = new Date(startDate);
        previousStartDate.setDate(previousStartDate.getDate() - 7);
        break;
      case "30d":
        startDate = new Date(now.setDate(now.getDate() - 30));
        previousStartDate = new Date(startDate);
        previousStartDate.setDate(previousStartDate.getDate() - 30);
        break;
      case "90d":
        startDate = new Date(now.setDate(now.getDate() - 90));
        previousStartDate = new Date(startDate);
        previousStartDate.setDate(previousStartDate.getDate() - 90);
        break;
      default:
        startDate = new Date(now.setDate(now.getDate() - 7));
        previousStartDate = new Date(startDate);
        previousStartDate.setDate(previousStartDate.getDate() - 7);
    }
    
    // Get total emails
    const totalEmails = await EmailTracker.count({
      where: {
        userId: req.user.id,
        sentDate: { [Op.gte]: startDate }
      }
    });
    
    // Get previous period total emails
    const prevTotalEmails = await EmailTracker.count({
      where: {
        userId: req.user.id,
        sentDate: {
          [Op.gte]: previousStartDate,
          [Op.lt]: startDate
        }
      }
    });
    
    // Get opened emails
    const openedEmails = await EmailTracker.count({
      where: {
        userId: req.user.id,
        sentDate: { [Op.gte]: startDate }
      },
      include: [
        {
          model: EmailEvent,
          as: "events",
          where: { eventType: "opened" },
          required: true
        }
      ]
    });
    
    // Get previous period opened emails
    const prevOpenedEmails = await EmailTracker.count({
      where: {
        userId: req.user.id,
        sentDate: {
          [Op.gte]: previousStartDate,
          [Op.lt]: startDate
        }
      },
      include: [
        {
          model: EmailEvent,
          as: "events",
          where: { eventType: "opened" },
          required: true
        }
      ]
    });
    
    // Get clicked emails
    const clickedEmails = await EmailTracker.count({
      where: {
        userId: req.user.id,
        sentDate: { [Op.gte]: startDate }
      },
      include: [
        {
          model: EmailEvent,
          as: "events",
          where: { eventType: "clicked" },
          required: true
        }
      ]
    });
    
    // Get previous period clicked emails
    const prevClickedEmails = await EmailTracker.count({
      where: {
        userId: req.user.id,
        sentDate: {
          [Op.gte]: previousStartDate,
          [Op.lt]: startDate
        }
      },
      include: [
        {
          model: EmailEvent,
          as: "events",
          where: { eventType: "clicked" },
          required: true
        }
      ]
    });
    
    // Calculate open and click rates
    const openRate = totalEmails > 0 ? (openedEmails / totalEmails) * 100 : 0;
    const clickRate = totalEmails > 0 ? (clickedEmails / totalEmails) * 100 : 0;
    
    const prevOpenRate = prevTotalEmails > 0 ? (prevOpenedEmails / prevTotalEmails) * 100 : 0;
    const prevClickRate = prevTotalEmails > 0 ? (prevClickedEmails / prevTotalEmails) * 100 : 0;
    
    // Calculate changes
    const calculateChange = (current, previous) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous) * 100;
    };
    
    const totalEmailsChange = calculateChange(totalEmails, prevTotalEmails);
    const openRateChange = calculateChange(openRate, prevOpenRate);
    const clickRateChange = calculateChange(clickRate, prevClickRate);
    
    res.json({
      success: true,
      stats: [
        {
          title: "Total Emails",
          value: totalEmails.toLocaleString(),
          change: `${totalEmailsChange > 0 ? "+" : ""}${totalEmailsChange.toFixed(1)}%`,
          isPositive: totalEmailsChange >= 0
        },
        {
          title: "Open Rate",
          value: `${openRate.toFixed(1)}%`,
          change: `${openRateChange > 0 ? "+" : ""}${openRateChange.toFixed(1)}%`,
          isPositive: openRateChange >= 0
        },
        {
          title: "Click Rate",
          value: `${clickRate.toFixed(1)}%`,
          change: `${clickRateChange > 0 ? "+" : ""}${clickRateChange.toFixed(1)}%`,
          isPositive: clickRateChange >= 0
        }
      ]
    });
  } catch (error) {
    console.error("Error getting email statistics:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Get email activity chart data
router.get("/chart-data", authMiddleware, async (req, res) => {
  try {
    const { timeRange = "7d" } = req.query;
    
    // Calculate date range
    const now = new Date();
    let startDate, days, interval, dateFormat;
    
    switch (timeRange) {
      case "7d":
        startDate = new Date(now.setDate(now.getDate() - 7));
        days = 7;
        interval = "day";
        dateFormat = "%a"; // Abbreviated day name (Mon, Tue, etc.)
        break;
      case "30d":
        startDate = new Date(now.setDate(now.getDate() - 30));
        days = 30;
        interval = "day";
        dateFormat = "%b %d"; // Month and day (Jan 01, etc.)
        break;
      case "90d":
        startDate = new Date(now.setDate(now.getDate() - 90));
        days = 13; // Group by weeks
        interval = "week";
        dateFormat = "Week %v"; // Week number
        break;
      default:
        startDate = new Date(now.setDate(now.getDate() - 7));
        days = 7;
        interval = "day";
        dateFormat = "%a";
    }
    
    // Generate date labels
    const dateLabels = [];
    const dateRanges = [];
    
    if (interval === "day") {
      for (let i = 0; i < days; i++) {
        const date = new Date(startDate);
        date.setDate(date.getDate() + i);
        
        const formattedDate = date.toLocaleDateString("en-US", {
          weekday: timeRange === "7d" ? "short" : undefined,
          month: timeRange === "30d" ? "short" : undefined,
          day: timeRange === "30d" ? "numeric" : undefined
        });
        
        dateLabels.push(formattedDate);
        
        // Create date range for this day
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);
        
        const dayEnd = new Date(date);
        dayEnd.setHours(23, 59, 59, 999);
        
        dateRanges.push({ start: dayStart, end: dayEnd });
      }
    } else if (interval === "week") {
      // Group by weeks for 90d view
      for (let i = 0; i < days; i++) {
        const weekStart = new Date(startDate);
        weekStart.setDate(weekStart.getDate() + (i * 7));
        
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        
        const formattedDate = `Week ${i + 1}`;
        dateLabels.push(formattedDate);
        
        // Create date range for this week
        const rangeStart = new Date(weekStart);
        rangeStart.setHours(0, 0, 0, 0);
        
        const rangeEnd = new Date(weekEnd);
        rangeEnd.setHours(23, 59, 59, 999);
        
        dateRanges.push({ start: rangeStart, end: rangeEnd });
      }
    }
    
    // Get data for each date range
    const chartData = [];
    
    for (let i = 0; i < dateRanges.length; i++) {
      const { start, end } = dateRanges[i];
      
      // Get emails sent in this range
      const emails = await EmailTracker.count({
        where: {
          userId: req.user.id,
          sentDate: {
            [Op.gte]: start,
            [Op.lte]: end
          }
        }
      });
      
      // Get emails opened in this range
      const opens = await EmailTracker.count({
        where: {
          userId: req.user.id,
          sentDate: {
            [Op.gte]: start,
            [Op.lte]: end
          }
        },
        include: [
          {
            model: EmailEvent,
            as: "events",
            where: { eventType: "opened" },
            required: true
          }
        ]
      });
      
      // Get emails clicked in this range
      const clicks = await EmailTracker.count({
        where: {
          userId: req.user.id,
          sentDate: {
            [Op.gte]: start,
            [Op.lte]: end
          }
        },
        include: [
          {
            model: EmailEvent,
            as: "events",
            where: { eventType: "clicked" },
            required: true
          }
        ]
      });
      
      chartData.push({
        date: dateLabels[i],
        emails,
        opens,
        clicks
      });
    }
    
    res.json({
      success: true,
      chartData
    });
  } catch (error) {
    console.error("Error getting chart data:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Get device distribution
router.get("/device-distribution", authMiddleware, async (req, res) => {
  try {
    const { timeRange = "7d" } = req.query;
    
    // Calculate date range
    const now = new Date();
    let startDate;
    
    switch (timeRange) {
      case "7d":
        startDate = new Date(now.setDate(now.getDate() - 7));
        break;
      case "30d":
        startDate = new Date(now.setDate(now.getDate() - 30));
        break;
      case "90d":
        startDate = new Date(now.setDate(now.getDate() - 90));
        break;
      default:
        startDate = new Date(now.setDate(now.getDate() - 7));
    }
    
    // Get all events for the user's trackers in the time range
    const events = await EmailEvent.findAll({
      include: [
        {
          model: EmailTracker,
          where: { userId: req.user.id },
          attributes: []
        }
      ],
      where: {
        timestamp: { [Op.gte]: startDate }
      },
      attributes: ["device"]
    });
    
    // Process device data
    const deviceMap = {
      Desktop: 0,
      Mobile: 0,
      Tablet: 0
    };
    
    events.forEach(event => {
      if (event.device.includes("Mobile") || event.device.includes("iPhone") || event.device.includes("Android")) {
        deviceMap.Mobile++;
      } else if (event.device.includes("Tablet") || event.device.includes("iPad")) {
        deviceMap.Tablet++;
      } else {
        deviceMap.Desktop++;
      }
    });
    
    // Calculate percentages
    const total = Object.values(deviceMap).reduce((sum, count) => sum + count, 0);
    
    const deviceData = Object.entries(deviceMap).map(([name, count]) => ({
      name,
      value: total > 0 ? Math.round((count / total) * 100) : 0
    }));
    
    res.json({
      success: true,
      deviceData
    });
  } catch (error) {
    console.error("Error getting device distribution:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Get recent campaigns (grouped by subject)
router.get("/campaigns", authMiddleware, async (req, res) => {
  try {
    const { timeRange = "7d", page = 0, size = 10 } = req.query;
    const offset = page * size;
    
    // Calculate date range
    const now = new Date();
    let startDate;
    
    switch (timeRange) {
      case "7d":
        startDate = new Date(now.setDate(now.getDate() - 7));
        break;
      case "30d":
        startDate = new Date(now.setDate(now.getDate() - 30));
        break;
      case "90d":
        startDate = new Date(now.setDate(now.getDate() - 90));
        break;
      default:
        startDate = new Date(now.setDate(now.getDate() - 7));
    }
    
    // Group emails by subject (as a simple way to identify "campaigns")
    const campaigns = await EmailTracker.findAll({
      where: {
        userId: req.user.id,
        sentDate: { [Op.gte]: startDate }
      },
      attributes: [
        "emailSubject",
        [Sequelize.fn("MAX", Sequelize.col("sentDate")), "lastSent"],
        [Sequelize.fn("COUNT", Sequelize.col("id")), "recipientCount"]
      ],
      group: ["emailSubject"],
      order: [[Sequelize.col("lastSent"), "DESC"]],
      limit: parseInt(size),
      offset: parseInt(offset),
      raw: true
    });
    
    // Get total count of unique subjects
    const totalCount = await EmailTracker.count({
      where: {
        userId: req.user.id,
        sentDate: { [Op.gte]: startDate }
      },
      distinct: true,
      col: "emailSubject"
    });
    
    // Get open and click rates for each campaign
    const campaignsWithStats = await Promise.all(
      campaigns.map(async (campaign) => {
        // Get trackers for this campaign
        const trackers = await EmailTracker.findAll({
          where: {
            userId: req.user.id,
            emailSubject: campaign.emailSubject,
            sentDate: { [Op.gte]: startDate }
          },
          attributes: ["id"],
          raw: true
        });
        
        const trackerIds = trackers.map(t => t.id);
        
        // Get open count
        const openCount = await EmailTracker.count({
          where: {
            id: { [Op.in]: trackerIds }
          },
          include: [
            {
              model: EmailEvent,
              as: "events",
              where: { eventType: "opened" },
              required: true
            }
          ]
        });
        
        // Get click count
        const clickCount = await EmailTracker.count({
          where: {
            id: { [Op.in]: trackerIds }
          },
          include: [
            {
              model: EmailEvent,
              as: "events",
              where: { eventType: "clicked" },
              required: true
            }
          ]
        });
        
        // Calculate rates
        const openRate = trackerIds.length > 0 ? Math.round((openCount / trackerIds.length) * 100) : 0;
        const clickRate = trackerIds.length > 0 ? Math.round((clickCount / trackerIds.length) * 100) : 0;
        
        return {
          id: campaign.emailSubject.replace(/\s+/g, "-").toLowerCase(), // Generate an ID from the subject
          subject: campaign.emailSubject,
          sentAt: campaign.lastSent,
          formattedSentAt: new Date(campaign.lastSent).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
          }),
          recipients: parseInt(campaign.recipientCount),
          opens: `${openRate}%`,
          clicks: `${clickRate}%`,
          status: "Completed"
        };
      })
    );
    
    res.json({
      success: true,
      content: campaignsWithStats,
      pageable: {
        pageNumber: parseInt(page),
        pageSize: parseInt(size),
        totalElements: totalCount,
        totalPages: Math.ceil(totalCount / size)
      }
    });
  } catch (error) {
    console.error("Error getting campaigns:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Export email insights
router.get("/export", authMiddleware, async (req, res) => {
  try {
    const { format = "csv", timeRange = "7d" } = req.query;
    
    // Calculate date range
    const now = new Date();
    let startDate;
    
    switch (timeRange) {
      case "7d":
        startDate = new Date(now.setDate(now.getDate() - 7));
        break;
      case "30d":
        startDate = new Date(now.setDate(now.getDate() - 30));
        break;
      case "90d":
        startDate = new Date(now.setDate(now.getDate() - 90));
        break;
      default:
        startDate = new Date(now.setDate(now.getDate() - 7));
    }
    
    // Group emails by subject (as a simple way to identify "campaigns")
    const campaigns = await EmailTracker.findAll({
      where: {
        userId: req.user.id,
        sentDate: { [Op.gte]: startDate }
      },
      attributes: [
        "emailSubject",
        [Sequelize.fn("MAX", Sequelize.col("sentDate")), "lastSent"],
        [Sequelize.fn("COUNT", Sequelize.col("id")), "recipientCount"]
      ],
      group: ["emailSubject"],
      order: [[Sequelize.col("lastSent"), "DESC"]],
      raw: true
    });
    
    // Get open and click rates for each campaign
    const campaignsWithStats = await Promise.all(
      campaigns.map(async (campaign) => {
        // Get trackers for this campaign
        const trackers = await EmailTracker.findAll({
          where: {
            userId: req.user.id,
            emailSubject: campaign.emailSubject,
            sentDate: { [Op.gte]: startDate }
          },
          attributes: ["id"],
          raw: true
        });
        
        const trackerIds = trackers.map(t => t.id);
        
        // Get open count
        const openCount = await EmailTracker.count({
          where: {
            id: { [Op.in]: trackerIds }
          },
          include: [
            {
              model: EmailEvent,
              as: "events",
              where: { eventType: "opened" },
              required: true
            }
          ]
        });
        
        // Get click count
        const clickCount = await EmailTracker.count({
          where: {
            id: { [Op.in]: trackerIds }
          },
          include: [
            {
              model: EmailEvent,
              as: "events",
              where: { eventType: "clicked" },
              required: true
            }
          ]
        });
        
        // Calculate rates
        const openRate = trackerIds.length > 0 ? Math.round((openCount / trackerIds.length) * 100) : 0;
        const clickRate = trackerIds.length > 0 ? Math.round((clickCount / trackerIds.length) * 100) : 0;
        
        return {
          Subject: campaign.emailSubject,
          "Sent Date": new Date(campaign.lastSent).toLocaleDateString(),
          Recipients: parseInt(campaign.recipientCount),
          "Open Rate": `${openRate}%`,
          "Click Rate": `${clickRate}%`
        };
      })
    );
    
    // Generate export file based on format
    if (format === "csv") {
      const createCsvStringifier = require("csv-writer").createObjectCsvStringifier;
      const csvStringifier = createCsvStringifier({
        header: [
          { id: "Subject", title: "Subject" },
          { id: "Sent Date", title: "Sent Date" },
          { id: "Recipients", title: "Recipients" },
          { id: "Open Rate", title: "Open Rate" },
          { id: "Click Rate", title: "Click Rate" }
        ]
      });
      
      const csvHeader = csvStringifier.getHeaderString();
      const csvBody = csvStringifier.stringifyRecords(campaignsWithStats);
      const csv = csvHeader + csvBody;
      
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", "attachment; filename=email-insights.csv");
      res.send(csv);
    } else if (format === "xlsx") {
      const Excel = require("exceljs");
      const workbook = new Excel.Workbook();
      const worksheet = workbook.addWorksheet("Email Insights");
      
      worksheet.columns = [
        { header: "Subject", key: "Subject", width: 30 },
        { header: "Sent Date", key: "Sent Date", width: 20 },
        { header: "Recipients", key: "Recipients", width: 15 },
        { header: "Open Rate", key: "Open Rate", width: 15 },
        { header: "Click Rate", key: "Click Rate", width: 15 }
      ];
      
      worksheet.addRows(campaignsWithStats);
      
      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", "attachment; filename=email-insights.xlsx");
      
      await workbook.xlsx.write(res);
      res.end();
    } else if (format === "pdf") {
      const PDFDocument = require("pdfkit");
      const doc = new PDFDocument();
      
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", "attachment; filename=email-insights.pdf");
      
      doc.pipe(res);
      
      // Add title
      doc.fontSize(16).text("Email Insights", { align: "center" });
      doc.moveDown();
      
      // Add table headers
      const headers = ["Subject", "Sent Date", "Recipients", "Open Rate", "Click Rate"];
      const columnWidths = [200, 100, 80, 80, 80];
      let y = doc.y;
      
      // Draw header row
      doc.fontSize(10).font("Helvetica-Bold");
      headers.forEach((header, i) => {
        const x = i === 0 ? 50 : headers.slice(0, i).reduce((sum, _, idx) => sum + columnWidths[idx], 50);
        doc.text(header, x, y, { width: columnWidths[i] });
      });
      
      doc.moveDown();
      y = doc.y;
      
      // Draw data rows
      doc.font("Helvetica");
      campaignsWithStats.forEach((row, rowIndex) => {
        if (y > 700) { // Check if we need a new page
          doc.addPage();
          y = 50;
        }
        
        const values = [
          row.Subject,
          row["Sent Date"],
          row.Recipients.toString(),
          row["Open Rate"],
          row["Click Rate"]
        ];
        
        values.forEach((value, i) => {
          const x = i === 0 ? 50 : headers.slice(0, i).reduce((sum, _, idx) => sum + columnWidths[idx], 50);
          doc.text(value, x, y, { width: columnWidths[i] });
        });
        
        y += 20;
      });
      
      doc.end();
    } else {
      res.status(400).json({ success: false, message: "Invalid format. Supported formats: csv, xlsx, pdf" });
    }
  } catch (error) {
    console.error("Error exporting email insights:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// Get email rates statistics (total emails, open rate, click rate)
router.get("/rates", authMiddleware, async (req, res) => {
  try {
    const { timeFilter = "last30days" } = req.query;
    const userId = req.user.id;
    
    console.log(`Getting email rates statistics for user ${userId} with timeFilter: ${timeFilter}`);
    
    // Calculate date range
    const now = new Date();
    let startDate;
    
    switch (timeFilter) {
      case "last7days":
        startDate = new Date(now);
        startDate.setDate(startDate.getDate() - 7);
        break;
      case "last30days":
        startDate = new Date(now);
        startDate.setDate(startDate.getDate() - 30);
        break;
      case "last90days":
      default:
        startDate = new Date(now);
        startDate.setDate(startDate.getDate() - 90);
        break;
    }
    
    console.log(`Date range: ${startDate.toISOString()} to ${now.toISOString()}`);
    
    // Get total emails sent
    const totalEmails = await EmailTracker.count({
      where: {
        userId: userId,
        sentDate: {
          [Op.gte]: startDate,
          [Op.lte]: now
        }
      }
    });
    
    // Get total opened emails
    const totalOpened = await EmailTracker.count({
      where: {
        userId: userId,
        sentDate: {
          [Op.gte]: startDate,
          [Op.lte]: now
        }
      },
      include: [{
        model: EmailEvent,
        as: 'events',
        where: {
          eventType: 'opened'
        },
        required: true
      }]
    });
    
    // Get total clicked emails
    const totalClicked = await EmailTracker.count({
      where: {
        userId: userId,
        sentDate: {
          [Op.gte]: startDate,
          [Op.lte]: now
        }
      },
      include: [{
        model: EmailEvent,
        as: 'events',
        where: {
          eventType: 'clicked'
        },
        required: true
      }]
    });
    
    // Calculate rates
    const openRate = totalEmails > 0 ? (totalOpened / totalEmails) * 100 : 0;
    
    // Calculate click rate based on opened emails (click-through rate)
    const clickThroughRate = totalOpened > 0 ? (totalClicked / totalOpened) * 100 : 0;
    
    // Calculate click rate based on all emails
    const overallClickRate = totalEmails > 0 ? (totalClicked / totalEmails) * 100 : 0;
    
    // Format rates to 2 decimal places
    const formattedOpenRate = openRate.toFixed(2);
    const formattedClickThroughRate = clickThroughRate.toFixed(2);
    const formattedOverallClickRate = overallClickRate.toFixed(2);
    
    // Prepare response
    const response = {
      success: true,
      timeFilter,
      data: {
        totalEmails,
        totalOpened,
        totalClicked,
        openRate: {
          value: openRate,
          formatted: `${formattedOpenRate}%`,
          denominator: 'all emails'
        },
        clickRate: {
          value: clickThroughRate,
          formatted: `${formattedClickThroughRate}%`,
          denominator: 'opened emails'
        },
        overallClickRate: {
          value: overallClickRate,
          formatted: `${formattedOverallClickRate}%`,
          denominator: 'all emails'
        }
      }
    };
    
    console.log(`Email rates statistics response:`, response);
    
    res.json(response);
    
  } catch (error) {
    console.error("Error getting email rates statistics:", error);
    res.status(500).json({ 
      success: false, 
      error: "Internal server error" 
    });
  }
});

// Get chart data for email insights
router.get("/charts", authMiddleware, async (req, res) => {
  try {
    const { timeFilter = "last30days" } = req.query;
    const userId = req.user.id;
    
    console.log(`Getting chart data for user ${userId} with timeFilter: ${timeFilter}`);
    
    // Calculate date range
    const now = new Date();
    let startDate, interval, dataPoints;
    
    switch (timeFilter) {
      case "last7days":
        startDate = new Date(now);
        startDate.setDate(startDate.getDate() - 7);
        interval = 1; // Daily data
        dataPoints = 7;
        break;
      case "last30days":
        startDate = new Date(now);
        startDate.setDate(startDate.getDate() - 30);
        interval = 2; // Bi-daily data
        dataPoints = 15;
        break;
      case "last90days":
      default:
        startDate = new Date(now);
        startDate.setDate(startDate.getDate() - 90);
        interval = 7; // Weekly data
        dataPoints = 13;
        break;
    }
    
    console.log(`Date range: ${startDate.toISOString()} to ${now.toISOString()}`);
    
    // Generate date ranges for data points
    const dateRanges = [];
    const dateLabels = [];
    
    for (let i = 0; i < dataPoints; i++) {
      const rangeStart = new Date(startDate);
      rangeStart.setDate(rangeStart.getDate() + (i * interval));
      
      const rangeEnd = new Date(rangeStart);
      rangeEnd.setDate(rangeEnd.getDate() + (interval - 1));
      
      // Ensure the last range doesn't exceed current date
      if (rangeEnd > now) {
        rangeEnd.setTime(now.getTime());
      }
      
      // Format date label based on timeFilter
      let dateLabel;
      if (timeFilter === "last7days") {
        // Day of week (Mon, Tue, etc.)
        dateLabel = rangeStart.toLocaleDateString('en-US', { weekday: 'short' });
      } else if (timeFilter === "last30days") {
        // Month and day (May 1, May 3, etc.)
        dateLabel = rangeStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      } else {
        // Month and day (Mar 1, Mar 8, etc.)
        dateLabel = rangeStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      }
      
      dateRanges.push({ start: rangeStart, end: rangeEnd });
      dateLabels.push(dateLabel);
    }
    
    // Get data for each date range
    const chartData = [];
    
    for (let i = 0; i < dateRanges.length; i++) {
      const { start, end } = dateRanges[i];
      
      // Get emails sent in this range
      const emails = await EmailTracker.count({
        where: {
          userId: userId,
          sentDate: {
            [Op.gte]: start,
            [Op.lte]: end
          }
        }
      });
      
      // Get emails opened in this range
      const opens = await EmailTracker.count({
        where: {
          userId: userId,
          sentDate: {
            [Op.gte]: start,
            [Op.lte]: end
          }
        },
        include: [
          {
            model: EmailEvent,
            as: "events",
            where: { eventType: "opened" },
            required: true
          }
        ]
      });
      
      // Get emails clicked in this range
      const clicks = await EmailTracker.count({
        where: {
          userId: userId,
          sentDate: {
            [Op.gte]: start,
            [Op.lte]: end
          }
        },
        include: [
          {
            model: EmailEvent,
            as: "events",
            where: { eventType: "clicked" },
            required: true
          }
        ]
      });
      
      chartData.push({
        date: dateLabels[i],
        emails,
        opens,
        clicks
      });
    }
    
    res.json({
      success: true,
      data: chartData
    });
    
  } catch (error) {
    console.error("Error getting chart data:", error);
    res.status(500).json({ 
      success: false, 
      error: "Internal server error" 
    });
  }
});

module.exports = router; 