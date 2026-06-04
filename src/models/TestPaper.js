const mongoose = require("mongoose");

const testPaperSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true,
  },
  roadmapId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "JourneyRoadmap",
    required: true,
  },
  topicName: {
    type: String,
    required: true,
  },
  subtopicName: {
    type: String,
    default: null,
  },
  title: {
    type: String,
    required: true,
  },
  examType: {
    type: String,
    enum: ["multiple-choice", "short-answer", "essay", "mixed"],
    required: true,
  },
  instructions: {
    type: String,
  },
  duration: {
    type: String,
  },
  totalMarks: {
    type: Number,
    required: true,
  },
  questions: [
    {
      question: {
        type: String,
        required: true,
      },
      type: {
        type: String,
        enum: ["multiple-choice", "short-answer", "essay"],
        required: true,
      },
      options: [
        {
          type: String,
        },
      ],
      marks: {
        type: Number,
        required: true,
      },
      difficulty: {
        type: String,
        enum: ["easy", "medium", "hard"],
      },
    },
  ],
  generatedAt: {
    type: Date,
    default: Date.now,
  },
  version: {
    type: Number,
    default: 1,
  },
});

// Index for faster queries
testPaperSchema.index({
  studentId: 1,
  roadmapId: 1,
  topicName: 1,
  subtopicName: 1,
});
testPaperSchema.index({ generatedAt: -1 });

module.exports = mongoose.model("TestPaper", testPaperSchema);
