const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
    select: false, // Don't return password by default
  },
  country: {
    type: String,
    default: null,
  },
  class: {
    type: String,
    default: null,
  },
  board: {
    type: String,
    default: null,
  },
  targetExam: {
    type: String,
    default: null,
  },
  studyHoursPerDay: {
    type: Number,
    default: 4,
    min: 1,
    max: 24,
  },
  preferredTime: {
    type: String,
    default: "Evening",
  },
  subjects: [
    {
      type: String,
    },
  ],
  examDate: {
    type: Date,
    default: null,
  },
  tokens: [
    {
      token: {
        type: String,
        required: true,
      },
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update the updatedAt timestamp before saving
studentSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

// Hash password before saving
studentSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Generate JWT token
studentSchema.methods.generateAuthToken = async function () {
  const student = this;
  const token = jwt.sign(
    { _id: student._id.toString(), email: student.email },
    process.env.JWT_SECRET || "your-default-secret-key-change-this",
    { expiresIn: "7d" },
  );

  student.tokens = student.tokens.concat({ token });
  await student.save();

  return token;
};

// Compare password
studentSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Remove sensitive data when converting to JSON
studentSchema.methods.toJSON = function () {
  const student = this.toObject();
  delete student.password;
  delete student.tokens;
  return student;
};

module.exports = mongoose.model("Student", studentSchema);
