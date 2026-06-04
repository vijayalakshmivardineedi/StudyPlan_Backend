const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
require("dotenv").config();

const connectDB = require("./config/db");

// Import routes
const authRoutes = require("./routes/authRoutes");
const studentRoutes = require("./routes/studentRoutes");
const aiRoutes = require("./routes/aiRoutes");
const syllabusRoutes = require("./routes/syllabusRoutes");
const progressRoutes = require("./routes/progressRoutes");
const journeyRoadmapRoutes = require("./routes/JourneyRoadmap");

// Initialize express app
const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/syllabus", syllabusRoutes);
app.use("/api/progress", progressRoutes);
app.use("/api/journeys", journeyRoadmapRoutes);

// Health check route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "JourneyBuilder API is running",
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      students: "/api/students",
      ai: "/api/ai",
      syllabus: "/api/syllabus",
      progress: "/api/progress",
      journeys: "/api/journeys",
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Something went wrong!",
    error: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📚 Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`🌐 API: http://localhost:${PORT}`);
});

module.exports = app;
