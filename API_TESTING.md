# JourneyBuilder API Testing Guide

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env` file in the root directory:

```
MONGODB_URI=mongodb://localhost:27017/journeybuilder
GEMINI_API_KEY=your_actual_gemini_api_key
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
PORT=5000
NODE_ENV=development
```

### 3. Get Gemini API Key

1. Go to https://makersuite.google.com/app/apikey
2. Create a new API key
3. Copy and paste it in your `.env` file

### 4. Start MongoDB

Make sure MongoDB is running on your machine or use MongoDB Atlas.

### 5. Seed Database

```bash
node seed.js
```

### 6. Start Server

```bash
npm run dev
```

## API Endpoints Testing

> **Note:** Most endpoints now require authentication. You'll need to register/login first and use the JWT token in the Authorization header.

### 1. Register a Student (Public)

```bash
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123",
  "country": "India",
  "class": "10",
  "board": "CBSE",
  "targetExam": "Board Exams",
  "studyHoursPerDay": 4,
  "preferredTime": "Evening",
  "subjects": ["Mathematics", "Science", "English"],
  "examDate": "2026-03-01"
}
```

**Response:** Returns student data and JWT token (save this token for subsequent requests)

```json
{
  "success": true,
  "message": "Student registered successfully",
  "data": {
    "student": { ... },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. Login (Public)

```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response:** Returns student data and JWT token

### 3. Get My Profile (Protected)

```bash
GET http://localhost:5000/api/auth/me
Authorization: Bearer YOUR_JWT_TOKEN_HERE
```

### 4. Update My Profile (Protected)

```bash
PATCH http://localhost:5000/api/auth/me
Authorization: Bearer YOUR_JWT_TOKEN_HERE
Content-Type: application/json

{
  "country": "USA",
  "class": "12",
  "studyHoursPerDay": 5
}
```

### 5. Change Password (Protected)

```bash
POST http://localhost:5000/api/auth/change-password
Authorization: Bearer YOUR_JWT_TOKEN_HERE
Content-Type: application/json

{
  "currentPassword": "securepassword123",
  "newPassword": "newsecurepassword456"
}
```

### 6. Logout (Protected)

```bash
POST http://localhost:5000/api/auth/logout
Authorization: Bearer YOUR_JWT_TOKEN_HERE
```

### 7. Generate AI Study Plan (Protected)

```bash
POST http://localhost:5000/api/ai/generate-study-plan
Authorization: Bearer YOUR_JWT_TOKEN_HERE
Content-Type: application/json

{}
```

This will:

- Analyze your profile
- Generate personalized study plan using Gemini AI
- Save the plan to database
- Return detailed daily schedule

**Note:** No need to send studentId - it uses the authenticated user automatically.

### 8. Get Daily Recommendation (Protected)

```bash
POST http://localhost:5000/api/ai/daily-recommendation
Authorization: Bearer YOUR_JWT_TOKEN_HERE
Content-Type: application/json

{}
```

````

Returns what the student should study today based on progress.

**Note:** No need to send studentId - it uses the authenticated user automatically.

### 9. Get My Progress (Protected)

```bash
GET http://localhost:5000/api/progress
Authorization: Bearer YOUR_JWT_TOKEN_HERE
````

### 10. Update My Progress (Protected)

```bash
POST http://localhost:5000/api/progress/update
Authorization: Bearer YOUR_JWT_TOKEN_HERE
Content-Type: application/json

{
  "subject": "Mathematics",
  "topic": "Real Numbers"
}
```

**Note:** No need to send studentId - it uses the authenticated user automatically.

### 11. Get Syllabus (Protected)

```bash
GET http://localhost:5000/api/syllabus/10/CBSE/Mathematics
Authorization: Bearer YOUR_JWT_TOKEN_HERE
```

### 12. Generate Quiz (Protected)

```bash
POST http://localhost:5000/api/ai/generate-quiz
Authorization: Bearer YOUR_JWT_TOKEN_HERE
Content-Type: application/json

{
  "subject": "Mathematics",
  "topic": "Trigonometry",
  "difficulty": "Medium",
  "numberOfQuestions": 5
}
```

token`: (save after login/registration) 4. Add Authorization header to all protected requests:

- Type: Bearer Token
- Token: `{{token}}`

## Using cURL

### Register Student

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securepassword123",
    "country": "India",
    "class": "10",
    "board": "CBSE",
    "studyHoursPerDay": 4,
    "subjects": ["Mathematics", "Science"]
  }'
```

### Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "securepassword123"
  }'
```

Save the token from the response!

### Generate Study Plan (with authentication)

````bash
curl -X POST httnew student (or login with existing account)
5. ✅ Save the JWT token from response
6. ✅ Use token in Authorization header for all subsequent requests
7. ✅ Generate study plan (uses Gemini AI)
8. ✅ Check your progress
9. ✅ Get daily recommendation
10. ✅ Generate a quiz

## Authentication Notes

- **All endpoints except register and login require authentication**
- Include the JWT token in the Authorization header: `Bearer YOUR_TOKEN`
- Tokens expire after 7 days
- You can login on multiple devices (multiple tokens)
- Use `/api/auth/logout` to invalidate current token
- Use `/api/auth/logout-all` to invalidate all tokens
### Generate Study Plan

```bash
curl -X POST http://localhost:5000/api/ai/generate-study-plan \
  -H "Content-Type: application/json" \
  -d '{"studentId": "YOUR_STUDENT_ID"}'
````

## Testing Flow

1. ✅ Start MongoDB
2. ✅ Seed database with syllabus
3. ✅ Start server
4. ✅ Register a student
5. ✅ Generate study plan (uses Gemini AI)
6. ✅ Check student progress
7. ✅ Get daily recommendation
8. ✅ Generate a quiz

## Expected Results

**After Study Plan Generation:**

- AI creates personalized daily schedule
- Plan saved in database
- Topics distributed based on study hours
- Weekly goals defined

**After Daily Recommendation:**

- AI suggests what to study today
- Based on current progress
- Considers exam date and priorities

**After Quiz Generation:**

- Multiple choice questions created
- Difficulty-appropriate content
- Explanations included

## Common Issues

### Gemini API Error

Authentication Errors

- **401 Unauthorized**: Token is missing, invalid, or expired
- **400 Bad Request**: Missing required fields (email, password)
- Make sure to include `Authorization: Bearer TOKEN` header
- Check that the token hasn't expired (7 day validity)

###

- Check if API key is valid
- Ensure internet connection
- V~~Build React/Next.js frontend~~

2. ~~Add authentication~~ ✅ **Completed!**
3. Implement frontend auth flow
4. Add notifications
5. Add mock test generation
6. Create progress dashboard
7. Deploy to production

## Additional Resources

- See [AUTHENTICATION.md](./AUTHENTICATION.md) for detailed authentication documentation
- Check `.env.example` for required environment variablesng in `.env`
- Verify database permissions

### Empty Progress

- Progress is initialized on student registration
- Syllabus must exist for the class/board/subject
- Run seed.js to populate syllabus data

## Next Steps

After testing backend:

1. Build React/Next.js frontend
2. Add authentication
3. Implement notifications
4. Add mock test generation
5. Create progress dashboard
6. Deploy to production
