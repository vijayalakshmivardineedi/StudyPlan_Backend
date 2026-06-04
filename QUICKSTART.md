# 🚀 Quick Start Guide

## ✅ What's Been Built

Your complete JourneyBuilder backend is ready with:

### 📁 Project Structure

```
llm/
├── src/
│   ├── config/          # Database & LLM configuration
│   ├── models/          # MongoDB schemas (Student, Syllabus, Progress, StudyPlan)
│   ├── controllers/     # Business logic
│   ├── services/        # AI & Study services
│   ├── routes/          # API endpoints
│   └── app.js           # Main Express server
├── seed.js              # Sample data seeder
├── package.json
└── .env                 # Configuration
```

### 🎯 Features Implemented

✅ **Student Management**

- Register students with profile
- Update student information
- Track multiple subjects

✅ **AI-Powered Study Plans**

- Generate personalized study plans using Gemini AI
- Daily task breakdown
- Weekly goals
- Time management

✅ **Progress Tracking**

- Topic completion tracking
- Percentage calculation
- Last studied topic
- Hours spent per subject

✅ **AI Recommendations**

- Daily study suggestions
- Priority-based recommendations
- Motivational tips

✅ **Quiz Generation**

- AI-generated questions
- Multiple choice format
- Difficulty levels
- Explanations included

✅ **Syllabus Management**

- CBSE Class 10 syllabus (Math, Science, English) pre-loaded
- Chapter-wise breakdown
- Topic organization
- Time estimates

## 🔧 Setup Steps

### 1️⃣ Get Gemini API Key (FREE)

1. Visit: https://makersuite.google.com/app/apikey
2. Sign in with Google account
3. Click "Create API Key"
4. Copy the key

### 2️⃣ Configure Environment

Open `.env` file and add your Gemini API key:

```
GEMINI_API_KEY=your_key_here
```

### 3️⃣ Start MongoDB

**Option A: Local MongoDB**

```bash
mongod
```

**Option B: MongoDB Atlas (Cloud - FREE)**

1. Go to mongodb.com/cloud/atlas
2. Create free account
3. Create cluster
4. Get connection string
5. Update MONGODB_URI in .env

### 4️⃣ Seed Database

```bash
npm run seed
```

This loads sample syllabus for Class 10 CBSE.

### 5️⃣ Start Server

```bash
npm run dev
```

Server will start at: http://localhost:5000

## 🧪 Testing Your Backend

### Test 1: Check if server is running

Open browser: http://localhost:5000

Should see:

```json
{
  "success": true,
  "message": "JourneyBuilder API is running"
}
```

### Test 2: Register a Student

**Using Postman/Thunder Client:**

```
POST http://localhost:5000/api/students/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "country": "India",
  "class": "10",
  "board": "CBSE",
  "studyHoursPerDay": 4,
  "preferredTime": "Evening",
  "subjects": ["Mathematics", "Science", "English"],
  "examDate": "2026-03-01"
}
```

**Response:** You'll get a `studentId` - save this!

### Test 3: Generate AI Study Plan

```
POST http://localhost:5000/api/ai/generate-study-plan
Content-Type: application/json

{
  "studentId": "paste_student_id_here"
}
```

**Result:** Gemini AI will create a personalized study plan!

### Test 4: Get Daily Recommendation

```
POST http://localhost:5000/api/ai/daily-recommendation
Content-Type: application/json

{
  "studentId": "paste_student_id_here"
}
```

**Result:** AI tells you what to study today!

## 📊 All API Endpoints

### Students

- `POST /api/students/register` - Register new student
- `GET /api/students` - Get all students
- `GET /api/students/:id` - Get student by ID
- `PUT /api/students/:id` - Update student

### AI Features

- `POST /api/ai/generate-study-plan` - Generate study plan
- `POST /api/ai/daily-recommendation` - Get today's recommendation
- `POST /api/ai/generate-quiz` - Generate quiz questions

### Progress

- `GET /api/progress/:studentId` - Get student progress
- `POST /api/progress/update` - Update topic completion

### Syllabus

- `GET /api/syllabus` - Get all syllabus
- `GET /api/syllabus/:class/:board/:subject` - Get specific syllabus
- `POST /api/syllabus` - Create new syllabus

## 🎓 Sample Testing Flow

1. **Register Student** → Get `studentId`
2. **Generate Study Plan** → AI creates schedule
3. **Check Progress** → See initialized progress
4. **Update Progress** → Mark topic as complete
5. **Get Daily Recommendation** → AI suggests next steps
6. **Generate Quiz** → Practice questions

## 🚨 Troubleshooting

### MongoDB Connection Error

```bash
# Check if MongoDB is running
mongod --version

# Or use MongoDB Atlas connection string
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/journeybuilder
```

### Gemini API Error

- Verify API key is correct in .env
- Check internet connection
- Ensure API key has no extra spaces

### No Syllabus Data

```bash
npm run seed
```

## 💡 What You Can Build in 1 Week

### Already Done (Day 1-2) ✅

- Complete backend structure
- Database models
- AI integration
- Core APIs

### Remaining (Day 3-7)

- **Day 3**: Add authentication (JWT)
- **Day 4**: Build basic React frontend
- **Day 5**: Create dashboard UI
- **Day 6**: Add notifications & reminders
- **Day 7**: Polish & deploy

## 📈 Next Steps

### Immediate

1. Test all endpoints with Postman
2. Verify AI responses are good
3. Add more syllabus data for other boards/classes

### This Week

1. Build simple React frontend
2. Connect frontend to backend
3. Create student dashboard
4. Deploy to Render/Railway (free)

### Future Enhancements

- Authentication & Authorization
- Email notifications
- WhatsApp reminders
- Mock test generation
- Video recommendations
- Study buddy matching
- Gamification (streaks, points)
- Mobile app

## 🎯 LLM Costs - FREE Tier

**Gemini API Free Tier:**

- 60 requests per minute
- FREE up to 1 million tokens/month
- Perfect for hackathons & MVPs
- No credit card required

**For your app:**

- Each study plan: ~2000 tokens
- Each recommendation: ~500 tokens
- Each quiz: ~1000 tokens

You can generate **hundreds of study plans per day** for FREE!

## 🏆 Demo Tips for Hackathon

1. **Pre-register 2-3 students** with different profiles
2. **Generate study plans** beforehand (faster demo)
3. **Show AI recommendations** changing with progress
4. **Generate quiz** on the fly (impressive!)
5. **Highlight scalability** - works for any board/country

## 📝 Important Notes

- Backend is **production-ready** structure
- AI responses may vary (Gemini's nature)
- Add authentication before deploying publicly
- Sample data is for Class 10 CBSE only
- Easy to extend to other classes/boards

## ✨ You're Ready!

Your backend is **fully functional**. You can:

1. Register students ✅
2. Generate AI study plans ✅
3. Track progress ✅
4. Get AI recommendations ✅
5. Generate quizzes ✅

**Start testing now! 🚀**
