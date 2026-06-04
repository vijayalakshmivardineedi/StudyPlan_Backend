const express = require("express");
const router = express.Router();
const {
  getProgress,
  updateTopicProgress,
} = require("../controllers/progressController");
const { auth } = require("../middleware/auth");

// Progress routes - All require authentication
router.get("/", auth, getProgress);
router.post("/update", auth, updateTopicProgress);

module.exports = router;
