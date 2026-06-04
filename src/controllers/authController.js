const Student = require("../models/Student");

/**
 * Register a new student
 * @route POST /api/auth/register
 */
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email, and password",
      });
    }

    // Check if student already exists
    const existingStudent = await Student.findOne({ email });
    if (existingStudent) {
      return res.status(400).json({
        success: false,
        message: "A student with this email already exists",
      });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long",
      });
    }

    // Create student
    const student = new Student({
      name,
      email,
      password,
      ...req.body, // Include other optional fields if provided
    });

    await student.save();

    // Generate token
    const token = await student.generateAuthToken();

    res.status(201).json({
      success: true,
      message: "Student registered successfully",
      data: {
        student,
        token,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({
      success: false,
      message: "Error registering student",
      error: error.message,
    });
  }
};

/**
 * Login a student
 * @route POST /api/auth/login
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    // Find student by email (include password field)
    const student = await Student.findOne({ email }).select("+password");

    if (!student) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Check password
    const isPasswordValid = await student.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Generate token
    const token = await student.generateAuthToken();

    // Remove password from response
    const studentData = student.toObject();
    delete studentData.password;

    res.json({
      success: true,
      message: "Login successful",
      data: {
        student: studentData,
        token,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Error logging in",
      error: error.message,
    });
  }
};

/**
 * Logout student (remove current token)
 * @route POST /api/auth/logout
 */
exports.logout = async (req, res) => {
  try {
    // Remove the current token
    req.student.tokens = req.student.tokens.filter(
      (tokenObj) => tokenObj.token !== req.token,
    );

    await req.student.save();

    res.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({
      success: false,
      message: "Error logging out",
      error: error.message,
    });
  }
};

/**
 * Logout from all devices (remove all tokens)
 * @route POST /api/auth/logout-all
 */
exports.logoutAll = async (req, res) => {
  try {
    req.student.tokens = [];
    await req.student.save();

    res.json({
      success: true,
      message: "Logged out from all devices successfully",
    });
  } catch (error) {
    console.error("Logout all error:", error);
    res.status(500).json({
      success: false,
      message: "Error logging out from all devices",
      error: error.message,
    });
  }
};

/**
 * Get current student profile
 * @route GET /api/auth/me
 */
exports.getProfile = async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        student: req.student,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching profile",
      error: error.message,
    });
  }
};

/**
 * Update student profile
 * @route PATCH /api/auth/me
 */
exports.updateProfile = async (req, res) => {
  try {
    const updates = Object.keys(req.body);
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

    const isValidOperation = updates.every((update) =>
      allowedUpdates.includes(update),
    );

    if (!isValidOperation) {
      return res.status(400).json({
        success: false,
        message: "Invalid updates. Cannot update restricted fields.",
      });
    }

    updates.forEach((update) => (req.student[update] = req.body[update]));
    await req.student.save();

    res.json({
      success: true,
      message: "Profile updated successfully",
      data: {
        student: req.student,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating profile",
      error: error.message,
    });
  }
};

/**
 * Change password
 * @route POST /api/auth/change-password
 */
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Please provide current and new password",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters long",
      });
    }

    // Get student with password
    const student = await Student.findById(req.student._id).select("+password");

    // Verify current password
    const isPasswordValid = await student.comparePassword(currentPassword);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect",
      });
    }

    // Update password
    student.password = newPassword;
    await student.save();

    res.json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({
      success: false,
      message: "Error changing password",
      error: error.message,
    });
  }
};

/**
 * Delete student account
 * @route DELETE /api/auth/me
 */
exports.deleteAccount = async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.student._id);

    res.json({
      success: true,
      message: "Account deleted successfully",
    });
  } catch (error) {
    console.error("Delete account error:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting account",
      error: error.message,
    });
  }
};
