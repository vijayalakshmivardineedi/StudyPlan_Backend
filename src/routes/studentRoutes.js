const express = require("express");
const router = express.Router();
const {
  registerStudent,
  getStudent,
  updateStudent,
  getAllStudents,
} = require("../controllers/studentController");
const { auth } = require("../middleware/auth");

// Student routes
// Note: Registration is now handled by /api/auth/register
router.get("/", auth, getAllStudents);
router.get("/:id", auth, getStudent);
router.put("/:id", auth, updateStudent);

module.exports = router;
