const express = require("express");
const router = express.Router();
const {
  generateAIStudyPlan,
  getDailyAIRecommendation,
  generateAIQuiz,
  createJourneyFromText,
  getJourneyById,
  generateTopicDetails,
  generateTest,
  getTestPapers,
  getTestPaperById,
} = require("../controllers/aiController");
const { auth } = require("../middleware/auth");

// AI routes - All require authentication
router.post("/generate-study-plan", auth, generateAIStudyPlan);
router.post("/daily-recommendation", auth, getDailyAIRecommendation);
router.post("/generate-quiz", auth, generateAIQuiz);
router.post("/create-journey", auth, createJourneyFromText);
router.get("/journey/:id", auth, getJourneyById);
router.post("/generate-topic-details", auth, generateTopicDetails);
router.post("/generate-test", auth, generateTest);
router.get("/test-papers", auth, getTestPapers);
router.get("/test-paper/:id", auth, getTestPaperById);

module.exports = router;
