/**
 * Professional Email Templates for Outsolvi
 *
 * All templates use inline CSS for maximum email client compatibility
 * Color scheme: Primary Blue (#4A90E2), Success Green (#28A745), Alert Red (#DC3545)
 * Logo: Embedded SVG for maximum compatibility
 */

// Outsolvi Logo SVG (embedded for email compatibility)
const OUTSOLVI_LOGO_SVG = `
<svg width="180" height="50" viewBox="0 0 180 50" xmlns="http://www.w3.org/2000/svg">
  <!-- Email icon circle -->
  <circle cx="25" cy="25" r="22" fill="#ffffff" opacity="0.15"/>
  <path d="M15 18 L25 26 L35 18 M15 18 L15 32 L35 32 L35 18"
        stroke="#ffffff" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>

  <!-- Outsolvi text -->
  <text x="55" y="32" font-family="'Segoe UI', Arial, sans-serif" font-size="24" font-weight="700" fill="#ffffff" letter-spacing="1">
    OUTSOLVI
  </text>
</svg>
`;

/**
 * Email Verification Template (Onboarding)
 * @param {string} verifyUrl - Verification URL
 * @param {string} recipientName - User's first name from signup
 */
const emailVerificationTemplate = (verifyUrl, recipientName = "there") => {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Verify Your Email - Outsolvi</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa;">
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #f4f7fa; padding: 40px 20px;">
        <tr>
            <td align="center">
                <!-- Email Container -->
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <!-- Header with Logo -->
                    <tr>
                        <td style="background: linear-gradient(135deg, #4A90E2 0%, #357ABD 100%); padding: 40px 30px; text-align: center; border-radius: 8px 8px 0 0;">
                            ${OUTSOLVI_LOGO_SVG}
                            <p style="margin: 15px 0 0 0; color: #E8F4FD; font-size: 13px; font-weight: 500; letter-spacing: 0.5px;">Email Tracking & Analytics Platform</p>
                        </td>
                    </tr>

                    <!-- Main Content -->
                    <tr>
                        <td style="padding: 50px 40px;">
                            <h2 style="margin: 0 0 20px 0; color: #333333; font-size: 24px; font-weight: 600;">Welcome to Outsolvi! 🎉</h2>

                            <p style="margin: 0 0 20px 0; color: #555555; font-size: 16px; line-height: 1.6;">
                                Hi ${recipientName},
                            </p>

                            <p style="margin: 0 0 20px 0; color: #555555; font-size: 16px; line-height: 1.6;">
                                Thank you for signing up with Outsolvi! We're excited to have you on board. To get started with tracking your emails and gaining valuable insights, please verify your email address.
                            </p>

                            <p style="margin: 0 0 30px 0; color: #555555; font-size: 16px; line-height: 1.6;">
                                Click the button below to verify your email and activate your account:
                            </p>

                            <!-- CTA Button -->
                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                                <tr>
                                    <td align="center">
                                        <a href="${verifyUrl}" style="display: inline-block; background: linear-gradient(135deg, #4A90E2 0%, #357ABD 100%); color: #ffffff; text-decoration: none; padding: 16px 40px; border-radius: 6px; font-size: 16px; font-weight: 600; box-shadow: 0 4px 12px rgba(74, 144, 226, 0.3);">
                                            Verify Email Address
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <!-- Alternative Link -->
                            <p style="margin: 30px 0 0 0; color: #888888; font-size: 14px; line-height: 1.6;">
                                If the button doesn't work, copy and paste this link into your browser:
                            </p>
                            <p style="margin: 10px 0 0 0; color: #4A90E2; font-size: 14px; word-break: break-all;">
                                <a href="${verifyUrl}" style="color: #4A90E2; text-decoration: underline;">${verifyUrl}</a>
                            </p>

                            <!-- Expiry Notice -->
                            <div style="margin: 30px 0 0 0; padding: 15px; background-color: #fff3cd; border-left: 4px solid #ffc107; border-radius: 4px;">
                                <p style="margin: 0; color: #856404; font-size: 14px;">
                                    ⚠️ <strong>Important:</strong> This verification link will expire in 1 hour.
                                </p>
                            </div>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background-color: #f8f9fa; padding: 30px 40px; border-radius: 0 0 8px 8px; border-top: 1px solid #e9ecef;">
                            <p style="margin: 0 0 15px 0; color: #666666; font-size: 14px; line-height: 1.6;">
                                Need help? Contact our support team at <a href="mailto:support@outsolvi.com" style="color: #4A90E2; text-decoration: none;">support@outsolvi.com</a>
                            </p>

                            <p style="margin: 0; color: #999999; font-size: 12px; line-height: 1.5;">
                                © ${new Date().getFullYear()} Outsolvi. All rights reserved.<br>
                                You received this email because you registered for an Outsolvi account.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
  `;
};

/**
 * Team Invitation Template
 * @param {string} inviteLink - Invitation URL
 * @param {string} groupName - Name of the group/team
 * @param {string} managerName - Name of the person sending invite
 * @param {string} managerEmail - Email of the person sending invite
 * @param {string} role - Role in the team (member, admin, etc.)
 */
const teamInvitationTemplate = (inviteLink, groupName, managerName, managerEmail, role) => {
  const roleDisplay = role.charAt(0).toUpperCase() + role.slice(1);

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Team Invitation - Outsolvi</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa;">
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #f4f7fa; padding: 40px 20px;">
        <tr>
            <td align="center">
                <!-- Email Container -->
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <!-- Header with Logo -->
                    <tr>
                        <td style="background: linear-gradient(135deg, #28A745 0%, #1e7e34 100%); padding: 40px 30px; text-align: center; border-radius: 8px 8px 0 0;">
                            ${OUTSOLVI_LOGO_SVG}
                            <p style="margin: 15px 0 0 0; color: #E8F4FD; font-size: 13px; font-weight: 500; letter-spacing: 0.5px;">Email Tracking & Analytics Platform</p>
                        </td>
                    </tr>

                    <!-- Main Content -->
                    <tr>
                        <td style="padding: 50px 40px;">
                            <h2 style="margin: 0 0 20px 0; color: #333333; font-size: 24px; font-weight: 600;">You've Been Invited! 🎊</h2>

                            <p style="margin: 0 0 20px 0; color: #555555; font-size: 16px; line-height: 1.6;">
                                Great news! You've been invited to join a team on Outsolvi.
                            </p>

                            <!-- Invitation Details Box -->
                            <div style="margin: 0 0 30px 0; padding: 25px; background-color: #f8f9fa; border-radius: 6px; border-left: 4px solid #28A745;">
                                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                                    <tr>
                                        <td style="padding: 8px 0;">
                                            <strong style="color: #333333; font-size: 14px;">Team:</strong>
                                            <span style="color: #555555; font-size: 14px; margin-left: 10px;">${groupName}</span>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 8px 0;">
                                            <strong style="color: #333333; font-size: 14px;">Invited by:</strong>
                                            <span style="color: #555555; font-size: 14px; margin-left: 10px;">${managerName}</span>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 8px 0;">
                                            <strong style="color: #333333; font-size: 14px;">Email:</strong>
                                            <span style="color: #555555; font-size: 14px; margin-left: 10px;">${managerEmail}</span>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="padding: 8px 0;">
                                            <strong style="color: #333333; font-size: 14px;">Your Role:</strong>
                                            <span style="display: inline-block; background-color: #28A745; color: #ffffff; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600; margin-left: 10px;">${roleDisplay}</span>
                                        </td>
                                    </tr>
                                </table>
                            </div>

                            <p style="margin: 0 0 30px 0; color: #555555; font-size: 16px; line-height: 1.6;">
                                Click the button below to accept the invitation and create your account:
                            </p>

                            <!-- CTA Button -->
                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                                <tr>
                                    <td align="center">
                                        <a href="${inviteLink}" style="display: inline-block; background: linear-gradient(135deg, #28A745 0%, #1e7e34 100%); color: #ffffff; text-decoration: none; padding: 16px 40px; border-radius: 6px; font-size: 16px; font-weight: 600; box-shadow: 0 4px 12px rgba(40, 167, 69, 0.3);">
                                            Accept Invitation
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <!-- Alternative Link -->
                            <p style="margin: 30px 0 0 0; color: #888888; font-size: 14px; line-height: 1.6;">
                                If the button doesn't work, copy and paste this link into your browser:
                            </p>
                            <p style="margin: 10px 0 0 0; color: #4A90E2; font-size: 14px; word-break: break-all;">
                                <a href="${inviteLink}" style="color: #4A90E2; text-decoration: underline;">${inviteLink}</a>
                            </p>

                            <!-- Expiry Notice -->
                            <div style="margin: 30px 0 0 0; padding: 15px; background-color: #fff3cd; border-left: 4px solid #ffc107; border-radius: 4px;">
                                <p style="margin: 0; color: #856404; font-size: 14px;">
                                    ⏰ <strong>Note:</strong> This invitation link will expire in 24 hours.
                                </p>
                            </div>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background-color: #f8f9fa; padding: 30px 40px; border-radius: 0 0 8px 8px; border-top: 1px solid #e9ecef;">
                            <p style="margin: 0 0 15px 0; color: #666666; font-size: 14px; line-height: 1.6;">
                                Questions? Contact us at <a href="mailto:support@outsolvi.com" style="color: #4A90E2; text-decoration: none;">support@outsolvi.com</a>
                            </p>

                            <p style="margin: 0; color: #999999; font-size: 12px; line-height: 1.5;">
                                © ${new Date().getFullYear()} Outsolvi. All rights reserved.<br>
                                You received this email because someone invited you to join their team on Outsolvi.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
  `;
};

/**
 * Password Reset Template
 */
const passwordResetTemplate = (resetUrl, recipientName = "there") => {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reset Your Password - Outsolvi</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa;">
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #f4f7fa; padding: 40px 20px;">
        <tr>
            <td align="center">
                <!-- Email Container -->
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <!-- Header with Logo -->
                    <tr>
                        <td style="background: linear-gradient(135deg, #DC3545 0%, #c82333 100%); padding: 40px 30px; text-align: center; border-radius: 8px 8px 0 0;">
                            ${OUTSOLVI_LOGO_SVG}
                            <p style="margin: 15px 0 0 0; color: #E8F4FD; font-size: 13px; font-weight: 500; letter-spacing: 0.5px;">Email Tracking & Analytics Platform</p>
                        </td>
                    </tr>

                    <!-- Main Content -->
                    <tr>
                        <td style="padding: 50px 40px;">
                            <h2 style="margin: 0 0 20px 0; color: #333333; font-size: 24px; font-weight: 600;">Password Reset Request 🔐</h2>

                            <p style="margin: 0 0 20px 0; color: #555555; font-size: 16px; line-height: 1.6;">
                                Hi ${recipientName},
                            </p>

                            <p style="margin: 0 0 20px 0; color: #555555; font-size: 16px; line-height: 1.6;">
                                We received a request to reset the password for your Outsolvi account. If you didn't make this request, you can safely ignore this email.
                            </p>

                            <p style="margin: 0 0 30px 0; color: #555555; font-size: 16px; line-height: 1.6;">
                                To reset your password, click the button below:
                            </p>

                            <!-- CTA Button -->
                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                                <tr>
                                    <td align="center">
                                        <a href="${resetUrl}" style="display: inline-block; background: linear-gradient(135deg, #dc3545 0%, #c82333 100%); color: #ffffff; text-decoration: none; padding: 16px 40px; border-radius: 6px; font-size: 16px; font-weight: 600; box-shadow: 0 4px 12px rgba(220, 53, 69, 0.3);">
                                            Reset Password
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <!-- Alternative Link -->
                            <p style="margin: 30px 0 0 0; color: #888888; font-size: 14px; line-height: 1.6;">
                                If the button doesn't work, copy and paste this link into your browser:
                            </p>
                            <p style="margin: 10px 0 0 0; color: #4A90E2; font-size: 14px; word-break: break-all;">
                                <a href="${resetUrl}" style="color: #4A90E2; text-decoration: underline;">${resetUrl}</a>
                            </p>

                            <!-- Security Notice -->
                            <div style="margin: 30px 0 0 0; padding: 15px; background-color: #f8d7da; border-left: 4px solid #dc3545; border-radius: 4px;">
                                <p style="margin: 0 0 10px 0; color: #721c24; font-size: 14px; font-weight: 600;">
                                    🔒 Security Notice
                                </p>
                                <p style="margin: 0; color: #721c24; font-size: 14px; line-height: 1.5;">
                                    This password reset link will expire in 1 hour. If you didn't request this reset, please contact our support team immediately.
                                </p>
                            </div>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background-color: #f8f9fa; padding: 30px 40px; border-radius: 0 0 8px 8px; border-top: 1px solid #e9ecef;">
                            <p style="margin: 0 0 15px 0; color: #666666; font-size: 14px; line-height: 1.6;">
                                Need help? Contact our support team at <a href="mailto:support@outsolvi.com" style="color: #4A90E2; text-decoration: none;">support@outsolvi.com</a>
                            </p>

                            <p style="margin: 0; color: #999999; font-size: 12px; line-height: 1.5;">
                                © ${new Date().getFullYear()} Outsolvi. All rights reserved.<br>
                                You received this email because a password reset was requested for your account.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
  `;
};

/**
 * Generic Notification Template
 */
const notificationTemplate = (title, message, buttonText = null, buttonUrl = null) => {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title} - Outsolvi</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa;">
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #f4f7fa; padding: 40px 20px;">
        <tr>
            <td align="center">
                <!-- Email Container -->
                <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <!-- Header with Logo -->
                    <tr>
                        <td style="background: linear-gradient(135deg, #6c757d 0%, #495057 100%); padding: 40px 30px; text-align: center; border-radius: 8px 8px 0 0;">
                            ${OUTSOLVI_LOGO_SVG}
                            <p style="margin: 15px 0 0 0; color: #E8F4FD; font-size: 13px; font-weight: 500; letter-spacing: 0.5px;">Email Tracking & Analytics Platform</p>
                        </td>
                    </tr>

                    <!-- Main Content -->
                    <tr>
                        <td style="padding: 50px 40px;">
                            <h2 style="margin: 0 0 20px 0; color: #333333; font-size: 24px; font-weight: 600;">${title}</h2>

                            <div style="margin: 0 0 30px 0; color: #555555; font-size: 16px; line-height: 1.6;">
                                ${message}
                            </div>

                            ${buttonText && buttonUrl ? `
                            <!-- CTA Button -->
                            <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                                <tr>
                                    <td align="center">
                                        <a href="${buttonUrl}" style="display: inline-block; background: linear-gradient(135deg, #6c757d 0%, #495057 100%); color: #ffffff; text-decoration: none; padding: 16px 40px; border-radius: 6px; font-size: 16px; font-weight: 600; box-shadow: 0 4px 12px rgba(108, 117, 125, 0.3);">
                                            ${buttonText}
                                        </a>
                                    </td>
                                </tr>
                            </table>
                            ` : ''}
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background-color: #f8f9fa; padding: 30px 40px; border-radius: 0 0 8px 8px; border-top: 1px solid #e9ecef;">
                            <p style="margin: 0 0 15px 0; color: #666666; font-size: 14px; line-height: 1.6;">
                                Questions? Contact us at <a href="mailto:support@outsolvi.com" style="color: #4A90E2; text-decoration: none;">support@outsolvi.com</a>
                            </p>

                            <p style="margin: 0; color: #999999; font-size: 12px; line-height: 1.5;">
                                © ${new Date().getFullYear()} Outsolvi. All rights reserved.
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
  `;
};

module.exports = {
  emailVerificationTemplate,
  teamInvitationTemplate,
  passwordResetTemplate,
  notificationTemplate,
};
