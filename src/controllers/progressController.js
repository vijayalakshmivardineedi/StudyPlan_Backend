const Progress = require("../models/Progress");
const {
  updateProgress,
  getStudentProgress,
} = require("../services/studyService");

/**
 * Get student progress
 * GET /api/progress
 */
const getProgress = async (req, res) => {
  try {
    // Use authenticated student ID from middleware
    const studentId = req.studentId;

    const progress = await getStudentProgress(studentId);

    res.status(200).json({
      success: true,
      count: progress.length,
      data: progress,
    });
  } catch (error) {
    console.error("Error in getProgress:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

/**
 * Update progress for a topic
 * POST /api/progress/update
 */
const updateTopicProgress = async (req, res) => {
  try {
    // Use authenticated student ID from middleware
    const studentId = req.studentId;
    const { subject, topic } = req.body;

    if (!subject || !topic) {
      return res.status(400).json({
        success: false,
        message: "Subject and topic are required",
      });
    }

    const progress = await updateProgress(studentId, subject, topic);

    res.status(200).json({
      success: true,
      message: "Progress updated successfully",
      data: progress,
    });
  } catch (error) {
    console.error("Error in updateTopicProgress:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  getProgress,
  updateTopicProgress,
};
