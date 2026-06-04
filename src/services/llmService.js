const { getModel, retryWithBackoff } = require("../config/llm");

/**
 * Generate a personalized study plan using Gemini AI
 */
async function generateStudyPlan(studentData) {
  try {
    const model = getModel();

    const prompt = `
You are an expert educational AI assistant. Create a detailed, personalized study plan.

Student Details:
- Name: ${studentData.name}
- Class: ${studentData.class}
- Board: ${studentData.board}
- Country: ${studentData.country}
- Subjects: ${studentData.subjects.join(", ")}
- Daily Study Hours: ${studentData.studyHoursPerDay} hours
- Preferred Study Time: ${studentData.preferredTime}
- Exam Date: ${studentData.examDate || "Not specified"}
- Target Exam: ${studentData.targetExam || "Regular exams"}

Task: Create a comprehensive study plan with:
1. Daily breakdown of topics to study
2. Time allocation for each subject
3. Weekly goals
4. Revision strategy
5. Important tips for exam preparation

Format the response as a structured JSON with the following structure:
{
  "overview": "Brief overview of the plan",
  "dailySchedule": [
    {
      "day": "Day 1",
      "tasks": [
        {
          "subject": "Math",
          "topic": "Trigonometry - Introduction",
          "duration": 60,
          "priority": "High"
        }
      ]
    }
  ],
  "weeklyGoals": [
    {
      "week": 1,
      "goals": ["Complete chapter 1", "Practice problems"]
    }
  ],
  "tips": ["Tip 1", "Tip 2"]
}

Provide a realistic, achievable plan based on the student's available study time.
`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    // Try to parse JSON from response
    try {
      // Remove markdown code blocks if present
      const jsonMatch =
        text.match(/```json\n([\s\S]*?)\n```/) ||
        text.match(/```\n([\s\S]*?)\n```/);
      const jsonText = jsonMatch ? jsonMatch[1] : text;
      return JSON.parse(jsonText);
    } catch (parseError) {
      // If JSON parsing fails, return the raw text
      return {
        overview: text,
        rawResponse: text,
      };
    }
  } catch (error) {
    console.error("Error generating study plan:", error);
    throw new Error("Failed to generate study plan");
  }
}

/**
 * Get daily AI recommendation for what to study
 */
async function getDailyRecommendation(studentData, progressData) {
  try {
    const model = getModel();

    const prompt = `
You are an educational AI assistant. Provide today's study recommendation.

Student Profile:
- Class: ${studentData.class}
- Board: ${studentData.board}
- Subjects: ${studentData.subjects.join(", ")}
- Daily Study Hours: ${studentData.studyHoursPerDay} hours

Progress Overview:
${progressData
  .map(
    (p) => `
- ${p.subject}: ${p.completionPercentage}% complete
  Last studied: ${p.lastStudied?.topic || "Not started"}
  Topics completed: ${p.completedTopics.length}
`,
  )
  .join("\n")}

Based on the student's progress, recommend:
1. What subject to focus on today
2. Specific topics to study
3. Approximate time for each topic
4. Why this recommendation makes sense

Keep the recommendation practical and motivating. Format as JSON:
{
  "recommendation": "Brief recommendation",
  "todaysFocus": [
    {
      "subject": "Math",
      "topic": "Trigonometry",
      "duration": 60,
      "reason": "You're behind on this topic"
    }
  ],
  "motivationalTip": "Encouraging message"
}
`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    try {
      const jsonMatch =
        text.match(/```json\n([\s\S]*?)\n```/) ||
        text.match(/```\n([\s\S]*?)\n```/);
      const jsonText = jsonMatch ? jsonMatch[1] : text;
      return JSON.parse(jsonText);
    } catch (parseError) {
      return {
        recommendation: text,
        rawResponse: text,
      };
    }
  } catch (error) {
    console.error("Error generating daily recommendation:", error);
    throw new Error("Failed to generate recommendation");
  }
}

/**
 * Generate quiz questions using AI
 */
async function generateQuiz(subject, topic, difficulty, numberOfQuestions) {
  try {
    const model = getModel();

    const prompt = `
You are an expert educational content creator. Generate quiz questions.

Parameters:
- Subject: ${subject}
- Topic: ${topic}
- Difficulty: ${difficulty}
- Number of Questions: ${numberOfQuestions}

Create ${numberOfQuestions} multiple-choice questions with 4 options each.
Include the correct answer and a brief explanation.

Format as JSON:
{
  "questions": [
    {
      "question": "What is 2+2?",
      "options": ["2", "3", "4", "5"],
      "correctAnswer": 2,
      "explanation": "2+2 equals 4"
    }
  ]
}
`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    try {
      const jsonMatch =
        text.match(/```json\n([\s\S]*?)\n```/) ||
        text.match(/```\n([\s\S]*?)\n```/);
      const jsonText = jsonMatch ? jsonMatch[1] : text;
      return JSON.parse(jsonText);
    } catch (parseError) {
      return {
        error: "Failed to parse quiz",
        rawResponse: text,
      };
    }
  } catch (error) {
    console.error("Error generating quiz:", error);
    throw new Error("Failed to generate quiz");
  }
}

/**
 * Generate a learning journey from text description
 */
async function generateJourneyFromText(
  textInput,
  studentData = {},
  usePersonalization = false,
) {
  try {
    const model = getModel();

    const personalizationContext =
      usePersonalization && studentData.name
        ? `
Student Context (for personalization):
- Name: ${studentData.name}
- Class: ${studentData.class || "Not specified"}
- Board: ${studentData.board || "Not specified"}
- Daily Study Hours: ${studentData.studyHoursPerDay || "Not specified"}

Use this student information to personalize the learning journey, duration, and difficulty level.
`
        : `
Note: Create a generic learning journey suitable for any learner.
`;

    const prompt = `
You are an expert educational AI assistant. Based on the following text input, create a personalized learning journey/study plan.

User Input:
"${textInput}"

${personalizationContext}

Task: Analyze the user's request and create a comprehensive learning journey with:
1. Clear title based on what user wants to learn
2. Main topics to cover (structured flow)
3. Subtopics under each main topic
4. Time estimates for each topic/subtopic
5. Resources for effective learning
6. Study schedule and tips

IMPORTANT: Format the response as a structured JSON with this EXACT structure:
{
  "title": "Clear, descriptive title of the journey",
  "description": "Brief 2-3 line description of what will be learned",
  "totalDuration": "Total estimated time (e.g., '3 months', '8 weeks', '60 hours')",
  "topics": [
    {
      "topicName": "Main Topic 1",
      "description": "What this topic covers",
      "duration": "Estimated time for this topic",
      "order": 1,
      "subtopics": [
        {
          "subtopicName": "Subtopic 1.1",
          "description": "What to learn in this subtopic",
          "duration": "Estimated time (e.g., '2 hours', '3 days')",
          "order": 1,
          "resources": ["Resource 1", "Resource 2", "Resource 3"]
        },
        {
          "subtopicName": "Subtopic 1.2",
          "description": "Next part to learn",
          "duration": "Estimated time",
          "order": 2,
          "resources": ["Resource 1", "Resource 2"]
        }
      ]
    },
    {
      "topicName": "Main Topic 2",
      "description": "Next major topic",
      "duration": "Estimated time",
      "order": 2,
      "subtopics": [
        {
          "subtopicName": "Subtopic 2.1",
          "description": "What to learn",
          "duration": "Time estimate",
          "order": 1,
          "resources": ["Resource list"]
        }
      ]
    }
  ],
  "schedule": {
    "daily": "Daily study routine suggestion (e.g., 'Study 2-3 hours daily, focusing on one subtopic per session')",
    "weekly": "Weekly milestone goals (e.g., 'Complete one main topic per week with all its subtopics')"
  },
  "tips": [
    "Practical tip 1 for success",
    "Practical tip 2 for effective learning",
    "Practical tip 3 for staying motivated"
  ],
  "motivation": "Encouraging message to keep the learner engaged and motivated"
}

Make the journey:
- Realistic and achievable
- Well-structured with clear progression
- Include 3-5 main topics
- Each topic should have 2-5 subtopics
- Provide specific, actionable resources
${usePersonalization ? "- Tailored to the student's level and available study time" : ""}
`;

    // Use retry logic for API call with exponential backoff
    const result = await retryWithBackoff(
      async () => {
        return await model.generateContent(prompt);
      },
      3,
      2000,
    ); // 3 retries, starting with 2 second delay

    const response = result.response;
    const text = response.text();

    // Try to parse JSON from response
    try {
      const jsonMatch =
        text.match(/```json\n([\s\S]*?)\n```/) ||
        text.match(/```\n([\s\S]*?)\n```/);
      const jsonText = jsonMatch ? jsonMatch[1] : text;
      const parsedData = JSON.parse(jsonText);

      // Ensure order fields are set
      if (parsedData.topics && Array.isArray(parsedData.topics)) {
        parsedData.topics.forEach((topic, index) => {
          if (!topic.order) topic.order = index + 1;
          if (topic.subtopics && Array.isArray(topic.subtopics)) {
            topic.subtopics.forEach((subtopic, subIndex) => {
              if (!subtopic.order) subtopic.order = subIndex + 1;
            });
          }
        });
      }

      return parsedData;
    } catch (parseError) {
      console.error("JSON parsing error:", parseError);
      // If JSON parsing fails, return formatted raw text
      return {
        title: "Custom Learning Journey",
        description: text.substring(0, 200),
        totalDuration: "To be determined",
        topics: [],
        rawResponse: text,
      };
    }
  } catch (error) {
    console.error("Error generating journey from text:", error);
    throw new Error("Failed to generate learning journey");
  }
}

/**
 * Generate detailed content for a specific topic or subtopic
 */
async function generateDetailedTopicContent(
  roadmapId,
  topicName,
  subtopicName = null,
  isPersonalized = false,
  studentData = {},
) {
  try {
    const model = getModel();

    const personalizationContext = isPersonalized
      ? `
Student Context:
- Name: ${studentData.name || "Student"}
- Class: ${studentData.class || "Not specified"}
- Board: ${studentData.board || "Not specified"}
- Study Hours Per Day: ${studentData.studyHoursPerDay || "Not specified"}
- Subjects: ${Array.isArray(studentData.subjects) ? studentData.subjects.join(", ") : "Not specified"}

Please tailor the content to suit this student's level and background.
`
      : "";

    const contentType = subtopicName ? "subtopic" : "topic";
    const contentName = subtopicName || topicName;

    const prompt = `
You are an expert educational content creator. Generate comprehensive, detailed learning content.

${personalizationContext}

Task: Create detailed learning content for the ${contentType}: "${contentName}"
${subtopicName ? `(Under topic: "${topicName}")` : ""}

Generate a detailed, educational explanation that includes:
1. **Concept Explanation**: Clear, thorough explanation of the concept
2. **Key Points**: Important points to remember
3. **Examples**: Real-world examples and use cases
4. **Step-by-Step Guide**: If applicable, break down into steps
5. **Common Mistakes**: What learners should avoid
6. **Practice Tips**: How to master this topic
7. **Additional Resources**: Suggested videos, articles, or books (mention types, not specific URLs)

Format the response as a well-structured, detailed markdown text (2000-3000 words) that can be displayed to students.
Use proper headings (##, ###), bullet points, and formatting for readability.

Make it engaging, educational, and comprehensive.
`;

    // Use retry logic for API call
    const result = await retryWithBackoff(
      async () => {
        return await model.generateContent(prompt);
      },
      3,
      2000,
    );

    const response = await result.response;
    const detailedContent = response.text();

    return {
      success: true,
      detailedContent: detailedContent,
      topicName: topicName,
      subtopicName: subtopicName,
      isPersonalized: isPersonalized,
    };
  } catch (error) {
    console.error("Error generating detailed topic content:", error);
    throw new Error("Failed to generate detailed content: " + error.message);
  }
}

/**
 * Generate a test paper for a specific topic or subtopic
 */
async function generateTestPaper(roadmapData, topicName, subtopicName = null) {
  try {
    const model = getModel();

    const topic = roadmapData.topics.find((t) => t.topicName === topicName);
    if (!topic) {
      throw new Error("Topic not found");
    }

    let subtopic = null;
    if (subtopicName) {
      subtopic = topic.subtopics?.find(
        (st) => st.subtopicName === subtopicName,
      );
    }

    const targetContent = subtopic || topic;
    const targetName = subtopicName || topicName;
    const contentDescription = targetContent.description || "";

    const prompt = `
You are an expert educational assessment creator. Generate a comprehensive test paper.

Journey Context:
- Title: ${roadmapData.title}
- Description: ${roadmapData.description}
- User Input: ${roadmapData.userInput}

Test Topic: ${targetName}
Topic Description: ${contentDescription}

Instructions:
1. Analyze the topic and determine the most appropriate exam format (multiple-choice, short answer, essay, or mixed)
2. Create questions that match real exam patterns and difficulty levels
3. Include a variety of question types if it's a mixed format
4. Ensure questions are clear, accurate, and test understanding rather than just memorization
5. Provide proper marks allocation for each question
6. Include clear instructions for students

Generate a test paper in the following JSON format:
{
  "title": "Test Paper Title",
  "examType": "multiple-choice | short-answer | essay | mixed",
  "instructions": "Clear instructions for taking the test",
  "duration": "Suggested time duration (e.g., '60 minutes')",
  "totalMarks": 100,
  "questions": [
    {
      "question": "The question text",
      "type": "multiple-choice | short-answer | essay",
      "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
      "marks": 5,
      "difficulty": "easy | medium | hard"
    }
  ]
}

Important Guidelines:
- For multiple-choice: Provide 4 options per question
- For short-answer: Questions requiring 2-5 sentence answers
- For essay: Questions requiring detailed explanations or analysis
- Make the test comprehensive and cover different aspects of the topic
- Total marks should add up correctly
- Include 10-20 questions depending on type and complexity
- Match the style and format of real academic exams for this subject

Generate the test paper now:`;

    // Use retry logic for API call
    const result = await retryWithBackoff(
      async () => {
        return await model.generateContent(prompt);
      },
      3,
      2000,
    );

    const response = result.response;
    let text = response.text();

    // Clean up the response
    text = text
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();

    const testData = JSON.parse(text);

    return {
      ...testData,
      topicName: targetName,
      generatedAt: new Date(),
    };
  } catch (error) {
    console.error("Error generating test paper:", error);
    throw new Error("Failed to generate test paper: " + error.message);
  }
}

module.exports = {
  generateStudyPlan,
  getDailyRecommendation,
  generateQuiz,
  generateJourneyFromText,
  generateDetailedTopicContent,
  generateTestPaper,
};
