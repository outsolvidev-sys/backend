require("dotenv").config({
  path: `.env.${process.env.NODE_ENV || "development"}`,
});
const express = require("express");
const cors = require("cors");
const path = require("path");
const { sequelize, connectDB } = require("./Config/db");
const { ensureDirectoriesExist } = require("./Middleware/fileMiddleware");
const authRoutes = require("./Routes/authRoutes");
const groupRoutes = require("./Routes/groupRoutes");
const inviteRoutes = require("./Routes/inviteRoutes");
const userRoutes = require("./Routes/userRoutes");
const emailTrackerRoutes = require("./Routes/emailTrackerRoutes");
const emailInsightsRoutes = require("./Routes/emailInsightsRoutes");
const activitiesRoutes = require("./Routes/activitiesRoutes");
const eventsRoutes = require("./Routes/eventsRoutes");
const adminRoutes = require("./Routes/adminRoutes");

const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use(ensureDirectoriesExist()); // Ensure required directories exist

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, 'public')));

// Remove strict CSP header set by express.static
app.use((req, res, next) => {
  res.removeHeader('Content-Security-Policy');
  next();
});

// Connect Database
connectDB();

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/invite", inviteRoutes);
app.use("/api/users", userRoutes);
app.use("/api/email-tracker", emailTrackerRoutes);
app.use("/api/email-insights", emailInsightsRoutes);
app.use("/api/activities", activitiesRoutes);
app.use("/api/events", eventsRoutes);
app.use("/api/admin", adminRoutes);

// API 404 handler
app.use('/api/*', (req, res) => {
  res.status(404).json({ message: 'API endpoint not found' });
});

// Serve the dashboard for non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(
    `🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`
  );
});
