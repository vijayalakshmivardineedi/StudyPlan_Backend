const jwt = require("jsonwebtoken");
const Student = require("../models/Student");

/**
 * Authentication middleware to verify JWT token
 * Adds student object to request if authenticated
 */
const auth = async (req, res, next) => {
  try {
    // Get token from header
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "No authentication token provided. Access denied.",
      });
    }

    // Verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your-default-secret-key-change-this",
    );

    // Find student with this token
    const student = await Student.findOne({
      _id: decoded._id,
      "tokens.token": token,
    });

    if (!student) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token. Please log in again.",
      });
    }

    // Attach student and token to request
    req.student = student;
    req.token = token;
    req.studentId = student._id;

    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid token format.",
      });
    }

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token has expired. Please log in again.",
      });
    }

    res.status(401).json({
      success: false,
      message: "Authentication failed.",
      error: error.message,
    });
  }
};

/**
 * Optional authentication middleware
 * Attaches student if token is valid, but doesn't fail if no token
 */
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (token) {
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || "your-default-secret-key-change-this",
      );

      const student = await Student.findOne({
        _id: decoded._id,
        "tokens.token": token,
      });

      if (student) {
        req.student = student;
        req.token = token;
        req.studentId = student._id;
      }
    }

    next();
  } catch (error) {
    // Silently fail for optional auth
    next();
  }
};

module.exports = { auth, optionalAuth };
