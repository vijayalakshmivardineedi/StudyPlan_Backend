# JourneyBuilder Backend

AI-powered personalized learning platform backend with JWT authentication

## Features

- 🔐 JWT-based authentication system
- 🤖 AI-powered study plan generation using Google Gemini
- 📊 Progress tracking and daily recommendations
- 📝 Quiz generation
- 👤 User profile management
- 🔒 Secure password hashing with bcrypt

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env` file:

```bash
cp .env.example .env
```

3. Configure your `.env` with required values:
   - `MONGODB_URI` - Your MongoDB connection string
   - `GEMINI_API_KEY` - Your Google Gemini API key
   - `JWT_SECRET` - A secure random string for JWT signing
   - `PORT` - Server port (default: 5000)

4. Start MongoDB locally or use MongoDB Atlas

5. Seed the database (optional):

```bash
npm run seed
```

6. Run the server:

```bash
npm run dev
```

## API Endpoints

### Authentication APIs (Public)

- `POST /api/auth/register` - Register new student
- `POST /api/auth/login` - Login and get JWT token

### Authentication APIs (Protected)

- `GET /api/auth/me` - Get current user profile
- `PATCH /api/auth/me` - Update current user profile
- `POST /api/auth/change-password` - Change password
- `POST /api/auth/logout` - Logout from current device
- `POST /api/auth/logout-all` - Logout from all devices
- `DELETE /api/auth/me` - Delete account

### Student APIs (Protected)

- `GET /api/students` - Get all students
- `GET /api/students/:id` - Get student profile
- `PUT /api/students/:id` - Update student profile

### Syllabus APIs (Protected)

- `GET /api/syllabus` - Get all syllabus
- `GET /api/syllabus/:class/:board/:subject` - Get specific syllabus
- `POST /api/syllabus` - Create syllabus

### AI APIs (Protected)

- `POST /api/ai/generate-study-plan` - Generate personalized study plan
- `POST /api/ai/daily-recommendation` - Get daily study recommendation
- `POST /api/ai/generate-quiz` - Generate quiz questions

### Progress APIs (Protected)

- `GET /api/progress` - Get current user's progress
- `POST /api/progress/update` - Update progress

> **Note:** All protected endpoints require a valid JWT token in the Authorization header: `Bearer YOUR_TOKEN`

## Tech Stack

- **Backend:** Node.js + Express
- **Database:** MongoDB + Mongoose
- **AI:** Google Gemini AI
- **Authentication:** JWT (JSON Web Tokens)
- **Security:** bcryptjs for password hashing
- **Development:** Nodemon, Morgan

## Documentation

- [API Testing Guide](./API_TESTING.md) - Detailed API testing instructions
- [Authentication Guide](./AUTHENTICATION.md) - Complete authentication documentation
- [Quick Start](./QUICKSTART.md) - Get started quickly

## Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Token expiration (7 days)
- Multi-device login support
- Secure password change functionality
- Protected API routes

## Project Structure

```
llm/
├── src/
│   ├── config/         # Configuration files
│   ├── controllers/    # Route controllers
│   ├── middleware/     # Custom middleware (auth)
│   ├── models/         # Mongoose models
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   └── app.js          # Express app setup
├── .env.example        # Environment variables template
├── package.json
└── seed.js            # Database seeding script
```
