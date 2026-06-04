const JourneyRoadmap = require("../models/JourneyRoadmap");
const Student = require("../models/Student");
const { sendEmail } = require("../config/email");

const getAllJourneyRoadmaps = async (req, res) => {
  const { studentId } = req.params;
  try {
    if (!studentId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const roadmaps = await JourneyRoadmap.find({
      studentId,
    }).sort({ createdAt: -1 });
    console.log(
      "Fetched roadmaps for studentId:",
      studentId,
      "Count:",
      roadmaps.length,
    );
    res.status(200).json({
      success: true,
      data: {
        roadmaps,
        count: roadmaps.length,
      },
    });
  } catch (error) {
    console.error("Error in getAllJourneyRoadmaps:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch journey roadmaps",
      error: error.message,
    });
  }
};

const getJourneyById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.studentId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const roadmap = await JourneyRoadmap.findById(id);

    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: "Journey roadmap not found",
      });
    }

    // Verify ownership
    if (roadmap.studentId.toString() !== req.studentId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized access to this roadmap",
      });
    }

    res.status(200).json({
      success: true,
      data: {
        journey: roadmap,
      },
    });
  } catch (error) {
    console.error("Error in getJourneyById:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch journey",
      error: error.message,
    });
  }
};

const updateJourneyProgress = async (req, res) => {
  try {
    const { id } = req.params;
    const { progress } = req.body;

    if (!req.studentId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const roadmap = await JourneyRoadmap.findById(id);

    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: "Journey roadmap not found",
      });
    }

    // Verify ownership
    if (roadmap.studentId.toString() !== req.studentId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized access to this roadmap",
      });
    }

    roadmap.progress = progress;
    await roadmap.save();

    res.status(200).json({
      success: true,
      data: {
        journey: roadmap,
      },
    });
  } catch (error) {
    console.error("Error in updateJourneyProgress:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update journey progress",
      error: error.message,
    });
  }
};

const deleteJourney = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.studentId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const roadmap = await JourneyRoadmap.findById(id);

    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: "Journey roadmap not found",
      });
    }

    // Verify ownership
    if (roadmap.studentId.toString() !== req.studentId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized access to this roadmap",
      });
    }

    await JourneyRoadmap.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Journey roadmap deleted successfully",
    });
  } catch (error) {
    console.error("Error in deleteJourney:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete journey",
      error: error.message,
    });
  }
};

const toggleNotifications = async (req, res) => {
  try {
    const { id } = req.params;
    const { enabled } = req.body;

    if (!req.studentId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const roadmap = await JourneyRoadmap.findById(id);

    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: "Journey roadmap not found",
      });
    }

    // Verify ownership
    if (roadmap.studentId.toString() !== req.studentId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized access to this roadmap",
      });
    }

    roadmap.notificationsEnabled = enabled;
    await roadmap.save();

    // Send confirmation email if notifications are enabled
    if (enabled) {
      try {
        const student = await Student.findById(req.studentId);
        if (student && student.email) {
          await sendEmail(
            student.email,
            `Notifications Enabled: ${roadmap.title}`,
            `You will now receive email notifications for your journey: ${roadmap.title}`,
            `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #4caf50;">✅ Notifications Enabled</h2>
                <p>You will now receive email notifications for your journey:</p>
                <p style="font-size: 1.2em; font-weight: bold; color: #333;">${roadmap.title}</p>
                <p>You'll be notified about:</p>
                <ul style="color: #666;">
                  <li>Progress updates</li>
                  <li>Milestone achievements</li>
                  <li>Daily reminders</li>
                </ul>
                <p style="color: #666; font-size: 0.9em;">Best regards,<br/>JourneyBuilder Team</p>
              </div>
            `,
          );
        }
      } catch (emailError) {
        console.error("Error sending confirmation email:", emailError);
        // Don't fail the request if email fails
      }
    }

    res.status(200).json({
      success: true,
      message: `Notifications ${enabled ? "enabled" : "disabled"} successfully`,
      data: {
        journey: roadmap,
      },
    });
  } catch (error) {
    console.error("Error in toggleNotifications:", error);
    res.status(500).json({
      success: false,
      message: "Failed to toggle notifications",
      error: error.message,
    });
  }
};

module.exports = {
  getAllJourneyRoadmaps,
  getJourneyById,
  updateJourneyProgress,
  deleteJourney,
  toggleNotifications,
};
