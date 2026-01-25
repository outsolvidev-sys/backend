/**
 * Admin Middleware
 *
 * Verifies that the authenticated user has admin role.
 * Must be used after authMiddleware to ensure req.user is populated.
 *
 * Usage: router.use(authMiddleware, adminMiddleware);
 */

const adminMiddleware = (req, res, next) => {
  try {
    // Check if user is authenticated (should be set by authMiddleware)
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    // Check if user has admin role
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: "Forbidden: Admin access required"
      });
    }

    // User is admin, proceed to next middleware/route handler
    next();
  } catch (error) {
    console.error("Admin middleware error:", error);
    res.status(500).json({
      success: false,
      message: "Server error during authorization check"
    });
  }
};

module.exports = adminMiddleware;
