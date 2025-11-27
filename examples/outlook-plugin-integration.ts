/**
 * Outlook Plugin Integration Example (TypeScript)
 * 
 * This file demonstrates how to integrate the email tracking API with an Outlook plugin.
 */

// Interfaces
interface EmailDetails {
  subject: string;
  to: string;
  toName: string;
  htmlBody: string;
  userToken: string;
}

interface TrackingData {
  id: number;
  trackingId: string;
  trackingPixelUrl: string;
  trackingInfo: any;
}

interface ProcessedEmail {
  processedHtml: string;
  trackingId: string | null;
}

interface ApiResponse {
  success: boolean;
  data?: TrackingData;
  message?: string;
}

// Configuration
const API_BASE_URL = 'https://your-api-url';

// Sample function to create a tracking pixel for an email
async function createTrackingPixel(emailDetails: EmailDetails): Promise<TrackingData> {
  try {
    // API endpoint for creating a tracking pixel
    const apiUrl = `${API_BASE_URL}/api/email-tracker`;
    
    // Email details
    const payload = {
      emailSubject: emailDetails.subject,
      recipientEmail: emailDetails.to,
      recipientName: emailDetails.toName,
      sentFrom: 'Outlook Plugin'
    };
    
    // Make API request to create tracking pixel
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${emailDetails.userToken}`
      },
      body: JSON.stringify(payload)
    });
    
    const data: ApiResponse = await response.json();
    
    if (!data.success || !data.data) {
      throw new Error(data.message || 'Failed to create tracking pixel');
    }
    
    return data.data;
  } catch (error) {
    console.error('Error creating tracking pixel:', error);
    throw error;
  }
}

// Sample function to add tracking pixel to email HTML
function addTrackingPixelToEmail(emailHtml: string, trackingPixelUrl: string): string {
  // Add the tracking pixel at the end of the email body
  const trackingPixelHtml = `<img src="${trackingPixelUrl}" width="1" height="1" alt="" style="display:none" />`;
  
  // Insert before the closing body tag
  if (emailHtml.includes('</body>')) {
    return emailHtml.replace('</body>', `${trackingPixelHtml}</body>`);
  }
  
  // If no body tag, append to the end
  return emailHtml + trackingPixelHtml;
}

// Sample function to wrap links with tracking URLs
function wrapLinksWithTracking(emailHtml: string, trackingId: string, apiBaseUrl: string): string {
  // Regular expression to find links in HTML
  const linkRegex = /<a\s+(?:[^>]*?\s+)?href="([^"]*)"([^>]*)>(.*?)<\/a>/gi;
  
  // Replace each link with a tracked link
  return emailHtml.replace(linkRegex, (match, url, attributes, text) => {
    // Skip if it's already a tracking link or a mailto link
    if (url.includes('/api/email-tracker/link/') || url.startsWith('mailto:')) {
      return match;
    }
    
    // Create tracking URL
    const trackingUrl = `${apiBaseUrl}/api/email-tracker/link/${trackingId}?url=${encodeURIComponent(url)}`;
    
    // Return the wrapped link
    return `<a href="${trackingUrl}"${attributes}>${text}</a>`;
  });
}

// Sample function to process an email before sending
async function processEmailBeforeSend(emailDetails: EmailDetails): Promise<ProcessedEmail> {
  try {
    // Create tracking pixel
    const trackingData = await createTrackingPixel(emailDetails);
    
    // Add tracking pixel to email
    let processedHtml = addTrackingPixelToEmail(
      emailDetails.htmlBody,
      trackingData.trackingPixelUrl
    );
    
    // Wrap links with tracking URLs
    processedHtml = wrapLinksWithTracking(
      processedHtml,
      trackingData.trackingId,
      API_BASE_URL
    );
    
    // Return the processed email HTML
    return {
      processedHtml,
      trackingId: trackingData.trackingId
    };
  } catch (error) {
    console.error('Error processing email:', error);
    // Return original HTML if there's an error
    return {
      processedHtml: emailDetails.htmlBody,
      trackingId: null
    };
  }
}

// Example usage in an Outlook add-in
function onSendHandler(event: Office.AddinCommands.Event): void {
  // Get the email details
  const item = Office.context.mailbox.item;
  
  // Get the email HTML body
  item.body.getAsync(Office.CoercionType.Html, async (result: Office.AsyncResult<string>) => {
    if (result.status === Office.AsyncResultStatus.Succeeded) {
      const htmlBody = result.value;
      
      // Get recipient info
      const to = item.to.emailAddresses[0].emailAddress;
      const toName = item.to.emailAddresses[0].displayName || '';
      
      try {
        // Process the email
        const { processedHtml, trackingId } = await processEmailBeforeSend({
          subject: item.subject,
          to: to,
          toName: toName,
          htmlBody: htmlBody,
          userToken: getUserToken() // Function to get the user's auth token
        });
        
        if (trackingId) {
          // Set the processed HTML as the email body
          item.body.setAsync(processedHtml, { coercionType: Office.CoercionType.Html }, (result) => {
            if (result.status === Office.AsyncResultStatus.Succeeded) {
              console.log('Email tracking added successfully');
              // Allow the send to continue
              event.completed({ allowEvent: true });
            } else {
              console.error('Failed to set email body:', result.error);
              // Allow the send to continue without tracking
              event.completed({ allowEvent: true });
            }
          });
        } else {
          // Allow the send to continue without tracking
          event.completed({ allowEvent: true });
        }
      } catch (error) {
        console.error('Error in onSendHandler:', error);
        // Allow the send to continue without tracking
        event.completed({ allowEvent: true });
      }
    } else {
      console.error('Failed to get email body:', result.error);
      // Allow the send to continue without tracking
      event.completed({ allowEvent: true });
    }
  });
}

// Function to get user token (implementation depends on your auth system)
function getUserToken(): string {
  // This would be implemented based on how you store/retrieve the user's auth token
  return localStorage.getItem('userAuthToken') || '';
}

// Export functions for use in the Outlook add-in
export {
  createTrackingPixel,
  addTrackingPixelToEmail,
  wrapLinksWithTracking,
  processEmailBeforeSend,
  onSendHandler,
  EmailDetails,
  TrackingData,
  ProcessedEmail
}; 