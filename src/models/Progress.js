const mongoose = require("mongoose");

const progressSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true,
  },
  subject: {
    type: String,
    required: true,
  },
  completedTopics: [
    {
      type: String,
    },
  ],
  lastStudied: {
    topic: {
      type: String,
    },
    date: {
      type: Date,
    },
  },
  completionPercentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  totalTopics: {
    type: Number,
    default: 0,
  },
  hoursSpent: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Create compound index for efficient queries
progressSchema.index({ studentId: 1, subject: 1 });

module.exports = mongoose.model("Progress", progressSchema);
