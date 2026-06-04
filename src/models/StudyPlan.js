const mongoose = require("mongoose");

const studyPlanSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true,
  },
  generatedAt: {
    type: Date,
    default: Date.now,
  },
  examDate: {
    type: Date,
    required: true,
  },
  dailyPlan: [
    {
      date: {
        type: Date,
        required: true,
      },
      tasks: [
        {
          subject: {
            type: String,
            required: true,
          },
          topic: {
            type: String,
            required: true,
          },
          duration: {
            type: Number, // in minutes
            required: true,
          },
          priority: {
            type: String,
            enum: ["High", "Medium", "Low"],
            default: "Medium",
          },
          completed: {
            type: Boolean,
            default: false,
          },
        },
      ],
    },
  ],
  weeklyGoals: [
    {
      week: {
        type: Number,
        required: true,
      },
      goals: [
        {
          type: String,
        },
      ],
    },
  ],
  isActive: {
    type: Boolean,
    default: true,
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

// Create index for efficient queries
studyPlanSchema.index({ studentId: 1, isActive: 1 });

module.exports = mongoose.model("StudyPlan", studyPlanSchema);
