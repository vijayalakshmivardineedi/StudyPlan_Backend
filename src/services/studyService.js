const StudyPlan = require("../models/StudyPlan");
const Progress = require("../models/Progress");
const Syllabus = require("../models/Syllabus");

/**
 * Calculate progress percentage for a student in a subject
 */
async function calculateProgress(studentId, subject) {
  try {
    const progress = await Progress.findOne({ studentId, subject });

    if (!progress) {
      return {
        completionPercentage: 0,
        completedTopics: [],
        totalTopics: 0,
      };
    }

    return {
      completionPercentage: progress.completionPercentage,
      completedTopics: progress.completedTopics,
      totalTopics: progress.totalTopics,
    };
  } catch (error) {
    console.error("Error calculating progress:", error);
    throw error;
  }
}

/**
 * Update student's progress for a topic
 */
async function updateProgress(studentId, subject, topic) {
  try {
    let progress = await Progress.findOne({ studentId, subject });

    if (!progress) {
      // Create new progress entry
      progress = new Progress({
        studentId,
        subject,
        completedTopics: [topic],
        lastStudied: {
          topic,
          date: new Date(),
        },
        totalTopics: 0,
        completionPercentage: 0,
      });
    } else {
      // Update existing progress
      if (!progress.completedTopics.includes(topic)) {
        progress.completedTopics.push(topic);
      }
      progress.lastStudied = {
        topic,
        date: new Date(),
      };
    }

    // Calculate completion percentage
    if (progress.totalTopics > 0) {
      progress.completionPercentage = Math.round(
        (progress.completedTopics.length / progress.totalTopics) * 100,
      );
    }

    progress.updatedAt = new Date();
    await progress.save();

    return progress;
  } catch (error) {
    console.error("Error updating progress:", error);
    throw error;
  }
}

/**
 * Get all progress for a student
 */
async function getStudentProgress(studentId) {
  try {
    const progress = await Progress.find({ studentId });
    return progress;
  } catch (error) {
    console.error("Error fetching student progress:", error);
    throw error;
  }
}

/**
 * Initialize progress tracking for a student's subjects
 */
async function initializeProgress(studentId, subjects, classLevel, board) {
  try {
    const progressEntries = [];

    for (const subject of subjects) {
      // Check if progress already exists
      const existingProgress = await Progress.findOne({ studentId, subject });

      if (!existingProgress) {
        // Get syllabus to count total topics
        const syllabus = await Syllabus.findOne({
          subject,
          class: classLevel,
          board,
        });

        const totalTopics = syllabus
          ? syllabus.chapters.reduce(
              (sum, chapter) => sum + chapter.topics.length,
              0,
            )
          : 0;

        const progress = new Progress({
          studentId,
          subject,
          completedTopics: [],
          totalTopics,
          completionPercentage: 0,
        });

        await progress.save();
        progressEntries.push(progress);
      }
    }

    return progressEntries;
  } catch (error) {
    console.error("Error initializing progress:", error);
    throw error;
  }
}

module.exports = {
  calculateProgress,
  updateProgress,
  getStudentProgress,
  initializeProgress,
};
