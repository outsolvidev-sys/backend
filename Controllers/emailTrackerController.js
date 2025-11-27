const EmailTracker = require('../Models/EmailTracker');
const EmailEvent = require('../Models/EmailEvent');
const { v4: uuidv4 } = require('uuid');
const geoip = require('geoip-lite');
const UAParser = require('ua-parser-js');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// Helper function to get location from IP
const getLocationFromIp = (ip) => {
  try {
    const geo = geoip.lookup(ip);
    if (geo) {
      return `${geo.city ? geo.city + ', ' : ''}${geo.country}`;
    }
    return 'Unknown';
  } catch (error) {
    console.error('Error getting location from IP:', error);
    return 'Unknown';
  }
};

// Helper function to get device info from user agent
const getDeviceInfo = (userAgent) => {
  try {
    const parser = new UAParser(userAgent);
    const result = parser.getResult();
    const browser = result.browser.name || 'Unknown';
    const os = result.os.name || 'Unknown';
    return `${browser} on ${os}`;
  } catch (error) {
    console.error('Error parsing user agent:', error);
    return 'Unknown';
  }
};

// Helper function to format date
const formatDate = (date) => {
  return new Date(date).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: true
  });
};

// Helper function to get time filter dates
const getTimeFilterDates = (timeFilter) => {
  const now = new Date();
  let startDate;
  
  switch (timeFilter) {
    case 'last7days':
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 7);
      break;
    case 'last30days':
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 30);
      break;
    case 'last90days':
    default:
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 90);
      break;
  }
  
  return {
    startDate,
    endDate: now
  };
};

// Helper function to calculate percentage change
const calculatePercentageChange = (current, previous) => {
  if (previous === 0) return current > 0 ? '100.0' : '0.0';
  const change = ((current - previous) / previous) * 100;
  return change.toFixed(1);
};

// Create a new email tracker
exports.createTracker = async (req, res) => {
  try {
    const { emailSubject, recipientEmail, recipientName, sentFrom } = req.body;
    
    if (!emailSubject || !recipientEmail) {
      return res.status(400).json({
        success: false,
        message: 'Email subject and recipient email are required'
      });
    }
    
    const trackingId = uuidv4();
    
    const emailTracker = new EmailTracker({
      userId: req.user.id,
      trackingId,
      emailSubject,
      recipientEmail,
      recipientName: recipientName || '',
      sentFrom: sentFrom || 'Web App',
      sentDate: new Date()
    });
    
    await emailTracker.save();
    
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const trackingPixelUrl = `${baseUrl}/api/email-tracker/pixel/${trackingId}`;
    
    return res.status(201).json({
      success: true,
      data: {
        id: emailTracker._id,
        trackingId,
        trackingPixelUrl,
        trackingInfo: emailTracker
      }
    });
  } catch (error) {
    console.error('Error creating email tracker:', error);
    return res.status(500).json({
      success: false,
      message: 'Error creating email tracker',
      error: error.message
    });
  }
};

// Track email open via pixel
exports.trackPixel = async (req, res) => {
  try {
    const { trackingId } = req.params;
    
    if (!trackingId) {
      return res.status(400).send('Bad Request');
    }
    
    const emailTracker = await EmailTracker.findOne({ trackingId });
    
    if (!emailTracker) {
      return res.status(404).send('Not Found');
    }
    
    const ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'];
    
    const emailEvent = new EmailEvent({
      trackerId: emailTracker._id,
      type: 'opened',
      ip: ip.replace('::ffff:', ''),
      userAgent,
      location: getLocationFromIp(ip.replace('::ffff:', '')),
      device: getDeviceInfo(userAgent)
    });
    
    await emailEvent.save();
    
    // Return a transparent 1x1 GIF
    const transparentGif = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
    res.writeHead(200, {
      'Content-Type': 'image/gif',
      'Content-Length': transparentGif.length,
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0'
    });
    return res.end(transparentGif);
  } catch (error) {
    console.error('Error tracking pixel:', error);
    // Still return a transparent GIF to avoid breaking the email
    const transparentGif = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
    res.writeHead(200, {
      'Content-Type': 'image/gif',
      'Content-Length': transparentGif.length
    });
    return res.end(transparentGif);
  }
};

// Track link click
exports.trackLink = async (req, res) => {
  try {
    const { trackingId } = req.params;
    const { url } = req.query;
    
    if (!trackingId || !url) {
      return res.status(400).json({
        success: false,
        message: 'Tracking ID and URL are required'
      });
    }
    
    const emailTracker = await EmailTracker.findOne({ trackingId });
    
    if (!emailTracker) {
      return res.status(404).json({
        success: false,
        message: 'Email tracker not found'
      });
    }
    
    const ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
    const userAgent = req.headers['user-agent'];
    
    const emailEvent = new EmailEvent({
      trackerId: emailTracker._id,
      type: 'clicked',
      ip: ip.replace('::ffff:', ''),
      userAgent,
      location: getLocationFromIp(ip.replace('::ffff:', '')),
      device: getDeviceInfo(userAgent),
      linkUrl: url
    });
    
    await emailEvent.save();
    
    // Redirect to the original URL
    return res.redirect(url);
  } catch (error) {
    console.error('Error tracking link click:', error);
    return res.status(500).json({
      success: false,
      message: 'Error tracking link click',
      error: error.message
    });
  }
};

// Get all email trackers for the current user
exports.getTrackers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 0;
    const size = parseInt(req.query.size) || 10;
    const search = req.query.search || '';
    const timeFilter = req.query.timeFilter || 'last90days';
    
    const { startDate, endDate } = getTimeFilterDates(timeFilter);
    
    const query = {
      userId: req.user.id,
      sentDate: { $gte: startDate, $lte: endDate }
    };
    
    if (search) {
      query.$or = [
        { emailSubject: { $regex: search, $options: 'i' } },
        { recipientEmail: { $regex: search, $options: 'i' } },
        { recipientName: { $regex: search, $options: 'i' } }
      ];
    }
    
    const total = await EmailTracker.countDocuments(query);
    
    const trackers = await EmailTracker.find(query)
      .sort({ sentDate: -1 })
      .skip(page * size)
      .limit(size);
    
    // Get event counts for each tracker
    const trackersWithEvents = await Promise.all(
      trackers.map(async (tracker) => {
        const eventCount = await EmailEvent.countDocuments({ trackerId: tracker._id });
        return {
          id: tracker._id,
          emailSubject: tracker.emailSubject,
          recipientEmail: tracker.recipientEmail,
          recipientName: tracker.recipientName,
          sentFrom: tracker.sentFrom,
          sentDate: tracker.sentDate,
          created_at: tracker.createdAt,
          eventCount
        };
      })
    );
    
    return res.status(200).json({
      success: true,
      content: trackersWithEvents,
      pageable: {
        pageNumber: page,
        pageSize: size,
        totalElements: total,
        totalPages: Math.ceil(total / size)
      }
    });
  } catch (error) {
    console.error('Error getting email trackers:', error);
    return res.status(500).json({
      success: false,
      message: 'Error getting email trackers',
      error: error.message
    });
  }
};

// Get a specific email tracker with events
exports.getTracker = async (req, res) => {
  try {
    const { id } = req.params;
    
    const tracker = await EmailTracker.findOne({
      _id: id,
      userId: req.user.id
    });
    
    if (!tracker) {
      return res.status(404).json({
        success: false,
        message: 'Email tracker not found'
      });
    }
    
    const events = await EmailEvent.find({ trackerId: tracker._id })
      .sort({ createdAt: -1 });
    
    const formattedEvents = events.map(event => ({
      id: event._id,
      type: event.type,
      timestamp: event.createdAt,
      formattedTimestamp: formatDate(event.createdAt),
      location: event.location,
      device: event.device,
      ip: event.ip,
      ...(event.linkUrl && { linkUrl: event.linkUrl })
    }));
    
    return res.status(200).json({
      success: true,
      data: {
        activityId: tracker._id,
        recipient: {
          name: tracker.recipientName,
          email: tracker.recipientEmail
        },
        subject: tracker.emailSubject,
        sentDate: tracker.sentDate,
        sentFrom: tracker.sentFrom,
        events: formattedEvents
      }
    });
  } catch (error) {
    console.error('Error getting email tracker:', error);
    return res.status(500).json({
      success: false,
      message: 'Error getting email tracker',
      error: error.message
    });
  }
};

// Get email tracking statistics
exports.getStats = async (req, res) => {
  try {
    const timeFilter = req.query.timeFilter || 'last90days';
    
    const { startDate, endDate } = getTimeFilterDates(timeFilter);
    
    // Calculate previous period
    const periodDuration = endDate - startDate;
    const previousStartDate = new Date(startDate);
    previousStartDate.setTime(previousStartDate.getTime() - periodDuration);
    const previousEndDate = new Date(startDate);
    
    // Current period stats
    const currentEmailsSent = await EmailTracker.countDocuments({
      userId: req.user.id,
      sentDate: { $gte: startDate, $lte: endDate }
    });
    
    const trackers = await EmailTracker.find({
      userId: req.user.id,
      sentDate: { $gte: startDate, $lte: endDate }
    });
    
    const trackerIds = trackers.map(tracker => tracker._id);
    
    const currentEmailsOpened = await EmailEvent.countDocuments({
      trackerId: { $in: trackerIds },
      type: 'opened'
    });
    
    const currentLinksClicked = await EmailEvent.countDocuments({
      trackerId: { $in: trackerIds },
      type: 'clicked'
    });
    
    // Previous period stats
    const previousEmailsSent = await EmailTracker.countDocuments({
      userId: req.user.id,
      sentDate: { $gte: previousStartDate, $lte: previousEndDate }
    });
    
    const previousTrackers = await EmailTracker.find({
      userId: req.user.id,
      sentDate: { $gte: previousStartDate, $lte: previousEndDate }
    });
    
    const previousTrackerIds = previousTrackers.map(tracker => tracker._id);
    
    const previousEmailsOpened = await EmailEvent.countDocuments({
      trackerId: { $in: previousTrackerIds },
      type: 'opened'
    });
    
    const previousLinksClicked = await EmailEvent.countDocuments({
      trackerId: { $in: previousTrackerIds },
      type: 'clicked'
    });
    
    // Calculate changes
    const emailsSentChange = calculatePercentageChange(currentEmailsSent, previousEmailsSent);
    const emailsOpenedChange = calculatePercentageChange(currentEmailsOpened, previousEmailsOpened);
    const linksClickedChange = calculatePercentageChange(currentLinksClicked, previousLinksClicked);
    
    return res.status(200).json({
      success: true,
      data: {
        emailsSent: {
          value: currentEmailsSent,
          formattedValue: currentEmailsSent.toString(),
          change: emailsSentChange,
          trend: parseFloat(emailsSentChange) >= 0 ? 'up' : 'down'
        },
        emailsOpened: {
          value: currentEmailsOpened,
          formattedValue: currentEmailsOpened.toString(),
          change: emailsOpenedChange,
          trend: parseFloat(emailsOpenedChange) >= 0 ? 'up' : 'down'
        },
        linksClicked: {
          value: currentLinksClicked,
          formattedValue: currentLinksClicked.toString(),
          change: linksClickedChange,
          trend: parseFloat(linksClickedChange) >= 0 ? 'up' : 'down'
        }
      }
    });
  } catch (error) {
    console.error('Error getting email statistics:', error);
    return res.status(500).json({
      success: false,
      message: 'Error getting email statistics',
      error: error.message
    });
  }
};

// Get device distribution
exports.getDeviceDistribution = async (req, res) => {
  try {
    const timeRange = req.query.timeRange || '7d';
    
    let days;
    switch (timeRange) {
      case '7d':
        days = 7;
        break;
      case '30d':
        days = 30;
        break;
      case '90d':
        days = 90;
        break;
      default:
        days = 7;
    }
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    // Get trackers for the user in the time range
    const trackers = await EmailTracker.find({
      userId: req.user.id,
      sentDate: { $gte: startDate }
    });
    
    const trackerIds = trackers.map(tracker => tracker._id);
    
    // Get all open events for these trackers
    const events = await EmailEvent.find({
      trackerId: { $in: trackerIds },
      type: 'opened'
    });
    
    // Categorize devices
    const deviceCounts = {
      Desktop: 0,
      Mobile: 0,
      Tablet: 0,
      Other: 0
    };
    
    events.forEach(event => {
      const deviceInfo = event.device.toLowerCase();
      
      if (deviceInfo.includes('android') || deviceInfo.includes('iphone') || deviceInfo.includes('mobile')) {
        deviceCounts.Mobile++;
      } else if (deviceInfo.includes('ipad') || deviceInfo.includes('tablet')) {
        deviceCounts.Tablet++;
      } else if (deviceInfo.includes('windows') || deviceInfo.includes('mac') || deviceInfo.includes('linux')) {
        deviceCounts.Desktop++;
      } else {
        deviceCounts.Other++;
      }
    });
    
    // Format for response
    const deviceData = Object.entries(deviceCounts)
      .filter(([_, value]) => value > 0)
      .map(([name, value]) => ({ name, value }));
    
    return res.status(200).json({
      success: true,
      deviceData
    });
  } catch (error) {
    console.error('Error getting device distribution:', error);
    return res.status(500).json({
      success: false,
      message: 'Error getting device distribution',
      error: error.message
    });
  }
};

// Export email tracking data
exports.exportData = async (req, res) => {
  try {
    const format = req.query.format || 'csv';
    const timeFilter = req.query.timeFilter || 'last90days';
    const search = req.query.search || '';
    
    const { startDate, endDate } = getTimeFilterDates(timeFilter);
    
    const query = {
      userId: req.user.id,
      sentDate: { $gte: startDate, $lte: endDate }
    };
    
    if (search) {
      query.$or = [
        { emailSubject: { $regex: search, $options: 'i' } },
        { recipientEmail: { $regex: search, $options: 'i' } },
        { recipientName: { $regex: search, $options: 'i' } }
      ];
    }
    
    const trackers = await EmailTracker.find(query).sort({ sentDate: -1 });
    
    // Get events for each tracker
    const data = await Promise.all(
      trackers.map(async (tracker) => {
        const openEvents = await EmailEvent.find({
          trackerId: tracker._id,
          type: 'opened'
        }).sort({ createdAt: 1 });
        
        const clickEvents = await EmailEvent.find({
          trackerId: tracker._id,
          type: 'clicked'
        }).sort({ createdAt: 1 });
        
        const firstOpenDate = openEvents.length > 0 ? openEvents[0].createdAt : null;
        const openCount = openEvents.length;
        const clickCount = clickEvents.length;
        
        return {
          subject: tracker.emailSubject,
          recipient: tracker.recipientEmail,
          recipientName: tracker.recipientName,
          sentDate: formatDate(tracker.sentDate),
          firstOpenDate: firstOpenDate ? formatDate(firstOpenDate) : 'Not opened',
          openCount,
          clickCount,
          sentFrom: tracker.sentFrom
        };
      })
    );
    
    // Generate file based on format
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `email-tracking-export-${timestamp}`;
    
    if (format === 'csv') {
      const csvFilePath = path.join(__dirname, '..', 'temp', `${fileName}.csv`);
      
      const csvWriter = createCsvWriter({
        path: csvFilePath,
        header: [
          { id: 'subject', title: 'Subject' },
          { id: 'recipient', title: 'Recipient Email' },
          { id: 'recipientName', title: 'Recipient Name' },
          { id: 'sentDate', title: 'Sent Date' },
          { id: 'firstOpenDate', title: 'First Open Date' },
          { id: 'openCount', title: 'Open Count' },
          { id: 'clickCount', title: 'Click Count' },
          { id: 'sentFrom', title: 'Sent From' }
        ]
      });
      
      await csvWriter.writeRecords(data);
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=${fileName}.csv`);
      
      const fileStream = fs.createReadStream(csvFilePath);
      fileStream.pipe(res);
      
      // Clean up file after sending
      fileStream.on('end', () => {
        fs.unlinkSync(csvFilePath);
      });
    } else if (format === 'xlsx') {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Email Tracking Data');
      
      worksheet.columns = [
        { header: 'Subject', key: 'subject', width: 30 },
        { header: 'Recipient Email', key: 'recipient', width: 30 },
        { header: 'Recipient Name', key: 'recipientName', width: 20 },
        { header: 'Sent Date', key: 'sentDate', width: 20 },
        { header: 'First Open Date', key: 'firstOpenDate', width: 20 },
        { header: 'Open Count', key: 'openCount', width: 10 },
        { header: 'Click Count', key: 'clickCount', width: 10 },
        { header: 'Sent From', key: 'sentFrom', width: 15 }
      ];
      
      worksheet.addRows(data);
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename=${fileName}.xlsx`);
      
      await workbook.xlsx.write(res);
      res.end();
    } else if (format === 'pdf') {
      const pdfFilePath = path.join(__dirname, '..', 'temp', `${fileName}.pdf`);
      
      const doc = new PDFDocument({ margin: 30, size: 'A4', layout: 'landscape' });
      const writeStream = fs.createWriteStream(pdfFilePath);
      
      doc.pipe(writeStream);
      
      // Add title
      doc.fontSize(16).text('Email Tracking Data Export', { align: 'center' });
      doc.moveDown();
      
      // Add date range
      doc.fontSize(10).text(`Date Range: ${formatDate(startDate)} to ${formatDate(endDate)}`, { align: 'center' });
      doc.moveDown();
      
      // Add table headers
      const headers = ['Subject', 'Recipient', 'Sent Date', 'First Open', 'Opens', 'Clicks', 'Sent From'];
      const colWidths = [150, 120, 100, 100, 50, 50, 80];
      
      let yPos = doc.y;
      let xPos = 30;
      
      // Draw header row
      doc.rect(xPos, yPos, doc.page.width - 60, 20).fill('#f0f0f0').stroke('#cccccc');
      
      headers.forEach((header, i) => {
        doc.fillColor('#000000').text(header, xPos + 5, yPos + 5, { width: colWidths[i], align: 'left' });
        xPos += colWidths[i];
      });
      
      yPos += 20;
      
      // Draw data rows
      data.forEach((row, rowIndex) => {
        if (yPos > doc.page.height - 50) {
          doc.addPage();
          yPos = 30;
        }
        
        xPos = 30;
        const rowHeight = 20;
        
        // Alternate row colors
        if (rowIndex % 2 === 0) {
          doc.rect(xPos, yPos, doc.page.width - 60, rowHeight).fill('#ffffff').stroke('#cccccc');
        } else {
          doc.rect(xPos, yPos, doc.page.width - 60, rowHeight).fill('#f9f9f9').stroke('#cccccc');
        }
        
        // Add row data
        doc.text(row.subject.substring(0, 25) + (row.subject.length > 25 ? '...' : ''), xPos + 5, yPos + 5, { width: colWidths[0] });
        xPos += colWidths[0];
        
        doc.text(row.recipient, xPos + 5, yPos + 5, { width: colWidths[1] });
        xPos += colWidths[1];
        
        doc.text(row.sentDate, xPos + 5, yPos + 5, { width: colWidths[2] });
        xPos += colWidths[2];
        
        doc.text(row.firstOpenDate, xPos + 5, yPos + 5, { width: colWidths[3] });
        xPos += colWidths[3];
        
        doc.text(row.openCount.toString(), xPos + 5, yPos + 5, { width: colWidths[4] });
        xPos += colWidths[4];
        
        doc.text(row.clickCount.toString(), xPos + 5, yPos + 5, { width: colWidths[5] });
        xPos += colWidths[5];
        
        doc.text(row.sentFrom, xPos + 5, yPos + 5, { width: colWidths[6] });
        
        yPos += rowHeight;
      });
      
      doc.end();
      
      writeStream.on('finish', () => {
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=${fileName}.pdf`);
        
        const fileStream = fs.createReadStream(pdfFilePath);
        fileStream.pipe(res);
        
        // Clean up file after sending
        fileStream.on('end', () => {
          fs.unlinkSync(pdfFilePath);
        });
      });
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid export format. Supported formats: csv, xlsx, pdf'
      });
    }
  } catch (error) {
    console.error('Error exporting data:', error);
    return res.status(500).json({
      success: false,
      message: 'Error exporting data',
      error: error.message
    });
  }
}; 