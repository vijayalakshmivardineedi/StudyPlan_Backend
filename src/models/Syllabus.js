const mongoose = require("mongoose");

const syllabusSchema = new mongoose.Schema({
  subject: {
    type: String,
    required: true,
  },
  class: {
    type: String,
    required: true,
  },
  board: {
    type: String,
    required: true,
  },
  country: {
    type: String,
    required: true,
  },
  chapters: [
    {
      name: {
        type: String,
        required: true,
      },
      topics: [
        {
          type: String,
          required: true,
        },
      ],
      estimatedHours: {
        type: Number,
        default: 0,
      },
    },
  ],
  totalHours: {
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
syllabusSchema.index({ subject: 1, class: 1, board: 1, country: 1 });

module.exports = mongoose.model("Syllabus", syllabusSchema);
