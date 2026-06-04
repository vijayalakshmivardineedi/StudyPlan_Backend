const mongoose = require("mongoose");

const journeyRoadmapSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  userInput: {
    type: String,
    required: true,
  },
  isPersonalized: {
    type: Boolean,
    default: false,
  },
  totalDuration: {
    type: String,
  },
  topics: [
    {
      topicName: {
        type: String,
        required: true,
      },
      description: {
        type: String,
      },
      duration: {
        type: String,
      },
      order: {
        type: Number,
        required: true,
      },
      subtopics: [
        {
          subtopicName: {
            type: String,
            required: true,
          },
          description: {
            type: String,
          },
          duration: {
            type: String,
          },
          order: {
            type: Number,
            required: true,
          },
          resources: [
            {
              type: String,
            },
          ],
          detailedContent: {
            type: String,
          },
          hasDetailedContent: {
            type: Boolean,
            default: false,
          },
          isCompleted: {
            type: Boolean,
            default: false,
          },
        },
      ],
      detailedContent: {
        type: String,
      },
      hasDetailedContent: {
        type: Boolean,
        default: false,
      },
      isCompleted: {
        type: Boolean,
        default: false,
      },
    },
  ],
  schedule: {
    daily: {
      type: String,
    },
    weekly: {
      type: String,
    },
  },
  tips: [
    {
      type: String,
    },
  ],
  motivation: {
    type: String,
  },
  progress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  notificationsEnabled: {
    type: Boolean,
    default: false,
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

// Update the updatedAt timestamp before saving
journeyRoadmapSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("JourneyRoadmap", journeyRoadmapSchema);
