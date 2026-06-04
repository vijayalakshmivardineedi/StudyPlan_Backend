const Syllabus = require("../models/Syllabus");

/**
 * Get all syllabus
 * GET /api/syllabus
 */
const getAllSyllabus = async (req, res) => {
  try {
    const { country, class: classLevel, board } = req.query;

    const filter = {};
    if (country) filter.country = country;
    if (classLevel) filter.class = classLevel;
    if (board) filter.board = board;

    const syllabus = await Syllabus.find(filter);

    res.status(200).json({
      success: true,
      count: syllabus.length,
      data: syllabus,
    });
  } catch (error) {
    console.error("Error in getAllSyllabus:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

/**
 * Get specific syllabus
 * GET /api/syllabus/:class/:board/:subject
 */
const getSyllabus = async (req, res) => {
  try {
    const { class: classLevel, board, subject } = req.params;

    const syllabus = await Syllabus.findOne({
      class: classLevel,
      board,
      subject,
    });

    if (!syllabus) {
      return res.status(404).json({
        success: false,
        message: "Syllabus not found",
      });
    }

    res.status(200).json({
      success: true,
      data: syllabus,
    });
  } catch (error) {
    console.error("Error in getSyllabus:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

/**
 * Create new syllabus (Admin function)
 * POST /api/syllabus
 */
const createSyllabus = async (req, res) => {
  try {
    const { subject, class: classLevel, board, country, chapters } = req.body;

    if (!subject || !classLevel || !board || !country || !chapters) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // Calculate total hours
    const totalHours = chapters.reduce(
      (sum, chapter) => sum + (chapter.estimatedHours || 0),
      0,
    );

    const syllabus = new Syllabus({
      subject,
      class: classLevel,
      board,
      country,
      chapters,
      totalHours,
    });

    await syllabus.save();

    res.status(201).json({
      success: true,
      message: "Syllabus created successfully",
      data: syllabus,
    });
  } catch (error) {
    console.error("Error in createSyllabus:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  getAllSyllabus,
  getSyllabus,
  createSyllabus,
};
