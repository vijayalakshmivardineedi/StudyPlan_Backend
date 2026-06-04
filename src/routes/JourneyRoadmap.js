const express = require("express");
const router = express.Router();
const {
  getAllJourneyRoadmaps,
  getJourneyById,
  updateJourneyProgress,
  deleteJourney,
  toggleNotifications,
} = require("../controllers/JourneyRoadmap");
const { auth } = require("../middleware/auth");

// Journey roadmap routes - All require authentication
router.get("/all/:studentId", auth, getAllJourneyRoadmaps);
router.get("/:id", auth, getJourneyById);
router.patch("/:id/progress", auth, updateJourneyProgress);
router.patch("/:id/notifications", auth, toggleNotifications);
router.delete("/:id", auth, deleteJourney);

module.exports = router;
