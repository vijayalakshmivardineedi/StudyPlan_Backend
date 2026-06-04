const express = require("express");
const router = express.Router();
const {
  getAllSyllabus,
  getSyllabus,
  createSyllabus,
} = require("../controllers/syllabusController");
const { auth } = require("../middleware/auth");

// Syllabus routes
router.get("/", auth, getAllSyllabus);
router.get("/:class/:board/:subject", auth, getSyllabus);
router.post("/", auth, createSyllabus);

module.exports = router;
