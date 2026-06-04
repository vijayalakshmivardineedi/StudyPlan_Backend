const Student = require("../models/Student");
const StudyPlan = require("../models/StudyPlan");
const Progress = require("../models/Progress");
const JourneyRoadmap = require("../models/JourneyRoadmap");
const TestPaper = require("../models/TestPaper");
const {
  generateStudyPlan,
  getDailyRecommendation,
  generateQuiz,
  generateJourneyFromText,
  generateDetailedTopicContent,
  generateTestPaper,
} = require("../services/llmService");
const { getStudentProgress } = require("../services/studyService");

/**
 * Generate AI study plan for a student
 * POST /api/ai/generate-study-plan
 */
const generateAIStudyPlan = async (req, res) => {
  try {
    // Use authenticated student ID from middleware
    const studentId = req.studentId;

    // Fetch student details
    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // Generate study plan using AI
    const aiPlan = await generateStudyPlan({
      name: student.name,
      class: student.class,
      board: student.board,
      country: student.country,
      subjects: student.subjects,
      studyHoursPerDay: student.studyHoursPerDay,
      preferredTime: student.preferredTime,
      examDate: student.examDate,
      targetExam: student.targetExam,
    });

    // Save the study plan to database
    const studyPlan = new StudyPlan({
      studentId: student._id,
      examDate:
        student.examDate || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // Default 90 days
      dailyPlan:
        aiPlan.dailySchedule?.map((day) => ({
          date: new Date(
            Date.now() +
              parseInt(day.day.replace("Day ", "")) * 24 * 60 * 60 * 1000,
          ),
          tasks: day.tasks || [],
        })) || [],
      weeklyGoals: aiPlan.weeklyGoals || [],
      isActive: true,
    });

    await studyPlan.save();

    res.status(201).json({
      success: true,
      message: "Study plan generated successfully",
      data: {
        plan: aiPlan,
        savedPlan: studyPlan,
      },
    });
  } catch (error) {
    console.error("Error in generateAIStudyPlan:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate study plan",
      error: error.message,
    });
  }
};

/**
 * Get daily AI recommendation
 * POST /api/ai/daily-recommendation
 */
const getDailyAIRecommendation = async (req, res) => {
  try {
    // Use authenticated student ID from middleware
    const studentId = req.studentId;

    // Fetch student details
    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // Fetch progress data
    const progressData = await getStudentProgress(studentId);

    // Generate daily recommendation
    const recommendation = await getDailyRecommendation(
      {
        class: student.class,
        board: student.board,
        subjects: student.subjects,
        studyHoursPerDay: student.studyHoursPerDay,
      },
      progressData,
    );

    res.status(200).json({
      success: true,
      data: recommendation,
    });
  } catch (error) {
    console.error("Error in getDailyAIRecommendation:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate recommendation",
      error: error.message,
    });
  }
};

/**
 * Generate quiz questions
 * POST /api/ai/generate-quiz
 */
const generateAIQuiz = async (req, res) => {
  try {
    const {
      subject,
      topic,
      difficulty = "Medium",
      numberOfQuestions = 5,
    } = req.body;

    if (!subject || !topic) {
      return res.status(400).json({
        success: false,
        message: "Subject and topic are required",
      });
    }

    // Generate quiz using AI
    const quiz = await generateQuiz(
      subject,
      topic,
      difficulty,
      numberOfQuestions,
    );

    res.status(200).json({
      success: true,
      data: quiz,
    });
  } catch (error) {
    console.error("Error in generateAIQuiz:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate quiz",
      error: error.message,
    });
  }
};

/**
 * Generate learning journey from text input
 * POST /api/ai/create-journey
 */
const createJourneyFromText = async (req, res) => {
  try {
    const { text, studentPersonalize = false } = req.body;

    if (!text || text.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: "Text input is required",
      });
    }

    // Check if student is authenticated
    if (!req.studentId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required to create journey",
      });
    }

    // Get student data
    const student = await Student.findById(req.studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    // Prepare student data based on personalization flag
    let studentData = {};
    let usePersonalization = false;

    if (studentPersonalize === true) {
      // Use full student details for personalization
      studentData = {
        name: student.name,
        class: student.class,
        board: student.board,
        studyHoursPerDay: student.studyHoursPerDay,
        subjects: student.subjects,
      };
      usePersonalization = true;
    }

    // Generate journey using AI
    const journey = await generateJourneyFromText(
      text,
      studentData,
      usePersonalization,
    );

    // Save journey to database
    const journeyRoadmap = new JourneyRoadmap({
      studentId: student._id,
      title: journey.title || "Learning Journey",
      description: journey.description || "",
      userInput: text,
      isPersonalized: usePersonalization,
      totalDuration: journey.totalDuration || "To be determined",
      topics:
        journey.topics?.map((topic) => ({
          topicName: topic.topicName,
          description: topic.description || "",
          duration: topic.duration || "",
          order: topic.order || 0,
          subtopics:
            topic.subtopics?.map((subtopic) => ({
              subtopicName: subtopic.subtopicName,
              description: subtopic.description || "",
              duration: subtopic.duration || "",
              order: subtopic.order || 0,
              resources: subtopic.resources || [],
              isCompleted: false,
            })) || [],
          isCompleted: false,
        })) || [],
      schedule: journey.schedule || {},
      tips: journey.tips || [],
      motivation: journey.motivation || "",
      progress: 0,
      isActive: true,
    });

    await journeyRoadmap.save();

    res.status(201).json({
      success: true,
      message: "Learning journey created successfully",
      data: {
        journey: journeyRoadmap,
        id: journeyRoadmap._id,
      },
    });
  } catch (error) {
    console.error("Error in createJourneyFromText:", error);

    // Provide user-friendly error messages
    let userMessage = "Failed to create learning journey";
    let statusCode = 500;

    if (
      error.message?.includes("503") ||
      error.message?.includes("high demand")
    ) {
      userMessage =
        "The AI service is currently experiencing high demand. We've tried multiple times but couldn't complete your request. Please try again in a few minutes.";
      statusCode = 503;
    } else if (error.message?.includes("429")) {
      userMessage = "Rate limit reached. Please wait a moment and try again.";
      statusCode = 429;
    }

    res.status(statusCode).json({
      success: false,
      message: userMessage,
      error: error.message,
      retryable: statusCode === 503 || statusCode === 429,
    });
  }
};

/**
 * Get journey roadmap by ID
 * GET /api/ai/journey/:id
 */
const getJourneyById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.studentId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const roadmap = await JourneyRoadmap.findById(id);

    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: "Journey roadmap not found",
      });
    }

    // Verify ownership
    if (roadmap.studentId.toString() !== req.studentId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized access to this roadmap",
      });
    }

    res.status(200).json({
      success: true,
      data: {
        journey: roadmap,
      },
    });
  } catch (error) {
    console.error("Error in getJourneyById:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch journey",
      error: error.message,
    });
  }
};

/**
 * Generate detailed content for a specific topic/subtopic
 * POST /api/ai/generate-topic-details
 */
const generateTopicDetails = async (req, res) => {
  try {
    const { roadmapId, topicName, subtopicName, topicIndex, subtopicIndex } =
      req.body;

    if (!roadmapId || !topicName) {
      return res.status(400).json({
        success: false,
        message: "Roadmap ID and topic name are required",
      });
    }

    // Check if student is authenticated
    if (!req.studentId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // Get journey roadmap
    const roadmap = await JourneyRoadmap.findById(roadmapId);
    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: "Journey roadmap not found",
      });
    }

    // Verify ownership
    if (roadmap.studentId.toString() !== req.studentId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized access to this roadmap",
      });
    }

    // Find the topic
    const topic = roadmap.topics.find((t) => t.topicName === topicName);
    if (!topic) {
      return res.status(404).json({
        success: false,
        message: "Topic not found in roadmap",
      });
    }

    // Check if generating for subtopic or topic
    let targetItem = topic;
    if (subtopicName) {
      const subtopic = topic.subtopics.find(
        (st) => st.subtopicName === subtopicName,
      );
      if (!subtopic) {
        return res.status(404).json({
          success: false,
          message: "Subtopic not found",
        });
      }
      targetItem = subtopic;
    }

    // Check if detailed content already exists
    if (targetItem.hasDetailedContent && targetItem.detailedContent) {
      return res.status(200).json({
        success: true,
        message: "Detailed content already exists",
        data: {
          detailedContent: targetItem.detailedContent,
          topicName: topicName,
          subtopicName: subtopicName,
          alreadyGenerated: true,
        },
      });
    }

    // Get student data if personalized
    let studentData = {};
    if (roadmap.isPersonalized) {
      const student = await Student.findById(req.studentId);
      if (student) {
        studentData = {
          name: student.name,
          class: student.class,
          board: student.board,
          studyHoursPerDay: student.studyHoursPerDay,
          subjects: student.subjects,
        };
      }
    }

    // Generate detailed content
    const result = await generateDetailedTopicContent(
      roadmapId,
      topicName,
      subtopicName,
      roadmap.isPersonalized,
      studentData,
    );

    // Save the detailed content to the database
    targetItem.detailedContent = result.detailedContent;
    targetItem.hasDetailedContent = true;

    await roadmap.save();

    res.status(200).json({
      success: true,
      message: "Detailed content generated successfully",
      data: {
        detailedContent: result.detailedContent,
        topicName: topicName,
        subtopicName: subtopicName,
        alreadyGenerated: false,
      },
    });
  } catch (error) {
    console.error("Error in generateTopicDetails:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate detailed content",
      error: error.message,
    });
  }
};

/**
 * Generate test paper for a specific topic/subtopic
 * POST /api/ai/generate-test
 * Body: { roadmapId, topicName, subtopicName (optional), regenerate (optional) }
 */
const generateTest = async (req, res) => {
  try {
    const { roadmapId, topicName, subtopicName, regenerate = false } = req.body;

    if (!req.studentId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!roadmapId || !topicName) {
      return res.status(400).json({
        success: false,
        message: "Roadmap ID and topic name are required",
      });
    }

    // Fetch the roadmap
    const roadmap = await JourneyRoadmap.findById(roadmapId);

    if (!roadmap) {
      return res.status(404).json({
        success: false,
        message: "Journey roadmap not found",
      });
    }

    // Verify ownership
    if (roadmap.studentId.toString() !== req.studentId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized access to this roadmap",
      });
    }

    // Check if test already exists (unless regenerate is true)
    if (!regenerate) {
      const existingTest = await TestPaper.findOne({
        studentId: req.studentId,
        roadmapId: roadmapId,
        topicName: topicName,
        subtopicName: subtopicName || null,
      }).sort({ generatedAt: -1 });
      console.log("Existing test found:", existingTest);
      if (existingTest) {
        return res.status(200).json({
          success: true,
          message: "Returning existing test paper",
          data: existingTest,
          isExisting: true,
        });
      }
    }

    console.log("Generating test paper for:", {
      roadmapId,
      topicName,
      subtopicName: subtopicName || "None",
      regenerate,
    });

    // Generate the test paper
    const testPaper = await generateTestPaper(roadmap, topicName, subtopicName);

    // Calculate version number
    const testCount = await TestPaper.countDocuments({
      studentId: req.studentId,
      roadmapId: roadmapId,
      topicName: topicName,
      subtopicName: subtopicName || null,
    });

    // Save to database
    const savedTest = new TestPaper({
      studentId: req.studentId,
      roadmapId: roadmapId,
      topicName: topicName,
      subtopicName: subtopicName || null,
      title: testPaper.title,
      examType: testPaper.examType,
      instructions: testPaper.instructions,
      duration: testPaper.duration,
      totalMarks: testPaper.totalMarks,
      questions: testPaper.questions,
      version: testCount + 1,
    });

    await savedTest.save();

    res.status(200).json({
      success: true,
      message: regenerate
        ? "Test paper regenerated successfully"
        : "Test paper generated successfully",
      data: savedTest,
      isExisting: false,
    });
  } catch (error) {
    console.error("Error in generateTest:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate test paper",
      error: error.message,
    });
  }
};

/**
 * Get test papers for a student
 * GET /api/ai/test-papers?roadmapId=xxx&topicName=xxx&subtopicName=xxx
 * Query params are optional - without them, returns all test papers for the student
 */
const getTestPapers = async (req, res) => {
  try {
    if (!req.studentId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const { roadmapId, topicName, subtopicName } = req.query;

    // Build query
    const query = { studentId: req.studentId };

    if (roadmapId) {
      query.roadmapId = roadmapId;
    }
    if (topicName) {
      query.topicName = topicName;
    }
    if (subtopicName) {
      query.subtopicName = subtopicName;
    }

    // Get test papers sorted by most recent first
    const testPapers = await TestPaper.find(query)
      .sort({ generatedAt: -1 })
      .populate("roadmapId", "title description");

    res.status(200).json({
      success: true,
      data: {
        testPapers,
        count: testPapers.length,
      },
    });
  } catch (error) {
    console.error("Error in getTestPapers:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch test papers",
      error: error.message,
    });
  }
};

/**
 * Get a single test paper by ID
 * GET /api/ai/test-paper/:id
 */
const getTestPaperById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.studentId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const testPaper = await TestPaper.findById(id).populate(
      "roadmapId",
      "title description",
    );

    if (!testPaper) {
      return res.status(404).json({
        success: false,
        message: "Test paper not found",
      });
    }

    // Verify ownership
    if (testPaper.studentId.toString() !== req.studentId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized access to this test paper",
      });
    }

    res.status(200).json({
      success: true,
      data: testPaper,
    });
  } catch (error) {
    console.error("Error in getTestPaperById:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch test paper",
      error: error.message,
    });
  }
};

module.exports = {
  generateAIStudyPlan,
  getDailyAIRecommendation,
  generateAIQuiz,
  createJourneyFromText,
  getJourneyById,
  generateTopicDetails,
  generateTest,
  getTestPapers,
  getTestPaperById,
};
