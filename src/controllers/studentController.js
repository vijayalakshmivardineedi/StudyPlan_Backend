const Student = require("../models/Student");
const { initializeProgress } = require("../services/studyService");

/**
 * Register a new student
 * POST /api/students/register
 */
const registerStudent = async (req, res) => {
  try {
    const {
      name,
      email,
      country,
      class: classLevel,
      board,
      targetExam,
      studyHoursPerDay,
      preferredTime,
      subjects,
      examDate,
    } = req.body;

    // Validate required fields
    if (
      !name ||
      !email ||
      !country ||
      !classLevel ||
      !board ||
      !studyHoursPerDay ||
      !subjects
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
      });
    }

    // Check if student already exists
    const existingStudent = await Student.findOne({ email });
    if (existingStudent) {
      return res.status(400).json({
        success: false,
        message: "Student with this email already exists",
      });
    }

    // Create new student
    const student = new Student({
      name,
      email,
      country,
      class: classLevel,
      board,
      targetExam,
      studyHoursPerDay,
      preferredTime,
      subjects,
      examDate,
    });

    await student.save();

    // Initialize progress tracking for all subjects
    await initializeProgress(student._id, subjects, classLevel, board);

    res.status(201).json({
      success: true,
      message: "Student registered successfully",
      data: student,
    });
  } catch (error) {
    console.error("Error in registerStudent:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

/**
 * Get student by ID
 * GET /api/students/:id
 */
const getStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    console.error("Error in getStudent:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

/**
 * Update student profile
 * PUT /api/students/:id
 */
const updateStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // Update fields
    const allowedUpdates = [
      "name",
      "country",
      "class",
      "board",
      "targetExam",
      "studyHoursPerDay",
      "preferredTime",
      "subjects",
      "examDate",
    ];

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        student[field] = req.body[field];
      }
    });

    student.updatedAt = Date.now();
    await student.save();

    res.status(200).json({
      success: true,
      message: "Student updated successfully",
      data: student,
    });
  } catch (error) {
    console.error("Error in updateStudent:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

/**
 * Get all students
 * GET /api/students
 */
const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: students.length,
      data: students,
    });
  } catch (error) {
    console.error("Error in getAllStudents:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = {
  registerStudent,
  getStudent,
  updateStudent,
  getAllStudents,
};
