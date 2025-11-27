/**
 * Email Tracking Pixel Test Script
 * 
 * This script demonstrates how to use the Email Tracking API to:
 * 1. Create a tracking pixel
 * 2. Add the tracking pixel to an email
 * 3. Wrap links with tracking URLs
 * 
 * To run this test:
 * 1. Start your server
 * 2. Run this script with Node.js: node tests/tracking-pixel-test.js
 */

const fetch = require('node-fetch');
const fs = require('fs');
const path = require('path');

// Configuration
const API_BASE_URL = 'http://localhost:5000/api';
const USER_TOKEN = 'YOUR_JWT_TOKEN'; // Replace with a valid JWT token

// Sample email details
const emailDetails = {
  emailSubject: 'Test Email Subject',
  recipientEmail: 'test@example.com',
  recipientName: 'Test User',
  sentFrom: 'Test Script'
};

// Sample email HTML
const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <title>Test Email</title>
</head>
<body>
  <h1>Hello, Test User!</h1>
  <p>This is a test email to demonstrate the tracking pixel functionality.</p>
  <p>Click on this <a href="https://example.com">link</a> to test link tracking.</p>
  <p>Or visit our <a href="https://github.com">GitHub</a> page.</p>
  <p>Regards,<br>Test Team</p>
</body>
</html>
`;

/**
 * Creates a tracking pixel for an email
 * @param {Object} emailDetails - Email details
 * @returns {Promise<Object>} - Tracking data
 */
async function createTrackingPixel(emailDetails) {
  try {
    const response = await fetch(`${API_BASE_URL}/email-tracker`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${USER_TOKEN}`
      },
      body: JSON.stringify(emailDetails)
    });
    
    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.message || 'Failed to create tracking pixel');
    }
    
    return data.data;
  } catch (error) {
    console.error('Error creating tracking pixel:', error);
    throw error;
  }
}

/**
 * Adds a tracking pixel to an email
 * @param {string} emailHtml - Email HTML content
 * @param {string} trackingPixelUrl - Tracking pixel URL
 * @returns {string} - Email HTML with tracking pixel
 */
function addTrackingPixelToEmail(emailHtml, trackingPixelUrl) {
  const trackingPixelHtml = `<img src="${trackingPixelUrl}" width="1" height="1" alt="" style="display:none" />`;
  
  if (emailHtml.includes('</body>')) {
    return emailHtml.replace('</body>', `${trackingPixelHtml}</body>`);
  }
  
  return emailHtml + trackingPixelHtml;
}

/**
 * Wraps links in an email with tracking URLs
 * @param {string} emailHtml - Email HTML content
 * @param {string} trackingId - Tracking ID
 * @param {string} apiBaseUrl - API base URL
 * @returns {string} - Email HTML with wrapped links
 */
function wrapLinksWithTracking(emailHtml, trackingId, apiBaseUrl) {
  const linkRegex = /<a\s+(?:[^>]*?\s+)?href="([^"]*)"([^>]*)>(.*?)<\/a>/gi;
  
  return emailHtml.replace(linkRegex, (match, url, attributes, text) => {
    if (url.includes('/api/email-tracker/link/') || url.startsWith('mailto:')) {
      return match;
    }
    
    const trackingUrl = `${apiBaseUrl}/email-tracker/link/${trackingId}?url=${encodeURIComponent(url)}`;
    return `<a href="${trackingUrl}"${attributes}>${text}</a>`;
  });
}

/**
 * Main function to run the test
 */
async function runTest() {
  try {
    console.log('Starting Email Tracking Pixel Test...');
    console.log('Email Details:', emailDetails);
    
    // Step 1: Create a tracking pixel
    console.log('\nStep 1: Creating tracking pixel...');
    const trackingData = await createTrackingPixel(emailDetails);
    console.log('Tracking Pixel Created:');
    console.log('- Tracking ID:', trackingData.trackingId);
    console.log('- Tracking Pixel URL:', trackingData.trackingPixelUrl);
    
    // Step 2: Add tracking pixel to email
    console.log('\nStep 2: Adding tracking pixel to email...');
    const emailWithPixel = addTrackingPixelToEmail(emailHtml, trackingData.trackingPixelUrl);
    
    // Step 3: Wrap links with tracking URLs
    console.log('\nStep 3: Wrapping links with tracking URLs...');
    const finalEmailHtml = wrapLinksWithTracking(emailWithPixel, trackingData.trackingId, API_BASE_URL);
    
    // Save the final email HTML to a file
    const outputPath = path.join(__dirname, 'tracking-pixel-test-output.html');
    fs.writeFileSync(outputPath, finalEmailHtml);
    console.log(`\nFinal email HTML saved to: ${outputPath}`);
    
    // Print instructions for testing
    console.log('\nTest Instructions:');
    console.log('1. Open the generated HTML file in a browser to trigger the tracking pixel');
    console.log('2. Click on the links to test link tracking');
    console.log('3. Check your database or API responses to verify tracking events');
    
    console.log('\nTest completed successfully!');
  } catch (error) {
    console.error('Test failed:', error);
  }
}

// Run the test
runTest(); 