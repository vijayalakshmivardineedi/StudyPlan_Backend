# Authentication Documentation

## Overview

The JourneyBuilder backend now includes JWT-based authentication to secure API endpoints and associate data with authenticated users.

## Features

- **User Registration**: Create new student accounts with email and password
- **User Login**: Authenticate and receive JWT tokens
- **Token-based Authentication**: Secure API endpoints with JWT tokens
- **Multiple Device Support**: Users can be logged in on multiple devices
- **Password Security**: Passwords are hashed using bcrypt
- **Profile Management**: Update profile, change password, delete account
- **Auto-expiring Tokens**: Tokens expire after 7 days

## Authentication Flow

1. **Register**: Create a new account with email and password
2. **Login**: Receive a JWT token
3. **Use Token**: Include token in Authorization header for protected routes
4. **Logout**: Invalidate the current token

## API Endpoints

### Public Endpoints (No Authentication Required)

#### Register

```
POST /api/auth/register
```

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123",
  "country": "India",
  "class": "12",
  "board": "CBSE",
  "subjects": ["Mathematics", "Physics", "Chemistry"]
}
```

**Response:**

```json
{
  "success": true,
  "message": "Student registered successfully",
  "data": {
    "student": {
      "_id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      ...
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Login

```
POST /api/auth/login
```

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "student": {
      "_id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      ...
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Protected Endpoints (Authentication Required)

All protected endpoints require the JWT token in the Authorization header:

```
Authorization: Bearer <your-token-here>
```

#### Get Profile

```
GET /api/auth/me
```

**Response:**

```json
{
  "success": true,
  "data": {
    "student": {
      "_id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      ...
    }
  }
}
```

#### Update Profile

```
PATCH /api/auth/me
```

**Request Body:**

```json
{
  "country": "USA",
  "class": "12",
  "studyHoursPerDay": 5
}
```

**Allowed Fields:**

- name
- country
- class
- board
- targetExam
- studyHoursPerDay
- preferredTime
- subjects
- examDate

#### Change Password

```
POST /api/auth/change-password
```

**Request Body:**

```json
{
  "currentPassword": "oldpassword123",
  "newPassword": "newpassword456"
}
```

#### Logout

```
POST /api/auth/logout
```

Removes the current token. You'll need to login again.

#### Logout All Devices

```
POST /api/auth/logout-all
```

Removes all tokens. Logs out from all devices.

#### Delete Account

```
DELETE /api/auth/me
```

Permanently deletes the student account and all associated data.

## Using Authentication in Other Endpoints

All the following endpoints now require authentication:

### Student Endpoints

- `GET /api/students` - Get all students
- `GET /api/students/:id` - Get specific student
- `PUT /api/students/:id` - Update student

### AI Endpoints

- `POST /api/ai/generate-study-plan` - Generate study plan (uses authenticated user)
- `POST /api/ai/daily-recommendation` - Get daily recommendation (uses authenticated user)
- `POST /api/ai/generate-quiz` - Generate quiz

### Progress Endpoints

- `GET /api/progress` - Get current user's progress
- `POST /api/progress/update` - Update current user's progress

### Syllabus Endpoints

- `GET /api/syllabus` - Get all syllabus
- `GET /api/syllabus/:class/:board/:subject` - Get specific syllabus
- `POST /api/syllabus` - Create syllabus

## Example Usage

### Using cURL

**Register:**

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securepassword123"
  }'
```

**Login:**

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "securepassword123"
  }'
```

**Use Protected Endpoint:**

```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Using JavaScript (Fetch)

```javascript
// Register
const registerResponse = await fetch(
  "http://localhost:5000/api/auth/register",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: "John Doe",
      email: "john@example.com",
      password: "securepassword123",
    }),
  },
);

const { data } = await registerResponse.json();
const token = data.token;

// Use token for authenticated requests
const profileResponse = await fetch("http://localhost:5000/api/auth/me", {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

const profile = await profileResponse.json();
```

## Security Considerations

1. **Always use HTTPS in production** to prevent token interception
2. **Store tokens securely** (e.g., httpOnly cookies or secure storage)
3. **Set strong JWT_SECRET** in your .env file
4. **Tokens expire after 7 days** - users need to re-login
5. **Passwords are hashed** using bcrypt with salt rounds
6. **Passwords are never returned** in API responses

## Environment Variables

Add to your `.env` file:

```env
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
```

Generate a strong secret:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## Error Responses

### 401 Unauthorized

```json
{
  "success": false,
  "message": "No authentication token provided. Access denied."
}
```

### 400 Bad Request

```json
{
  "success": false,
  "message": "Please provide email and password"
}
```

### 500 Server Error

```json
{
  "success": false,
  "message": "Error logging in",
  "error": "Detailed error message"
}
```

## Migration Notes

### Changes to Existing Endpoints

- **AI Endpoints**: No longer require `studentId` in request body. Uses authenticated user automatically.
- **Progress Endpoints**: No longer require `studentId` in params/body. Uses authenticated user automatically.
- **Student Registration**: Moved from `/api/students/register` to `/api/auth/register`

### Required Fields

Some fields that were previously required are now optional during registration:

- country
- class
- board
- studyHoursPerDay
- subjects

Users can update these later via the `/api/auth/me` endpoint.

## Testing Authentication

See [API_TESTING.md](./API_TESTING.md) for detailed testing examples with sample requests.
