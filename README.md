# SkillSync AI - Backend Setup Guide

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd server
npm install
```

### 2. Configure Environment Variables

Edit the `.env` file with your actual credentials:

```env
# MongoDB (Get from https://mongodb.com/cloud/atlas)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/skillsync?retryWrites=true&w=majority

# JWT Secret (Generate a random string)
JWT_SECRET=your_super_secret_random_string_here

# Google Gemini API (Get from https://aistudio.google.com/app/apikey)
GEMINI_API_KEY=AIzaSy...your_key_here

# Optional: Cloudinary (for resume storage in production)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

PORT=5000
```

### 3. Start the Server
```bash
npm run dev
```

You should see:
```
✅ Connected to MongoDB
🚀 Server running on port 5000
```

---

## 📋 API Endpoints Reference

### Authentication Routes (`/api/auth`)

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "student"  // or "employer"
}

// For employers, add:
{
  "companyName": "Tech Corp"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student"
  }
}
```

---

### Internship Routes (`/api/internships`)

#### Get All Internships
```http
GET /api/internships
```

#### Create Internship (Employer only)
```http
POST /api/internships
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "title": "Frontend Developer Intern",
  "description": "Work on React applications...",
  "requiredSkills": ["React", "JavaScript", "CSS"],
  "location": "Remote",
  "duration": "3 months",
  "stipend": "$500/month",
  "experienceRequired": "Fresher"
}
```

#### Get My Posted Internships (Employer)
```http
GET /api/internships/my/postings
Authorization: Bearer YOUR_TOKEN
```

---

### Application Routes (`/api/applications`)

#### Upload Resume (Student)
```http
POST /api/applications/upload-resume
Authorization: Bearer YOUR_TOKEN
Content-Type: multipart/form-data

Form Data:
  resume: [PDF file]
```

#### Check Match Score BEFORE Applying
```http
GET /api/applications/predict-match/:internshipId
Authorization: Bearer YOUR_TOKEN
```

**Response:**
```json
{
  "matchScore": 85,
  "aiAnalysis": {
    "reasoning": "Strong match based on React and JavaScript experience...",
    "matchedSkills": ["React", "JavaScript"],
    "missingSkills": ["MongoDB"],
    "recommendations": "Consider building a project with MongoDB..."
  }
}
```

#### Generate AI Cover Letter
```http
POST /api/applications/generate-cover-letter/:internshipId
Authorization: Bearer YOUR_TOKEN
```

#### Apply to Internship
```http
POST /api/applications/apply/:internshipId
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "coverLetter": "Dear Hiring Manager..."  // Optional
}
```

#### Get My Applications (Student)
```http
GET /api/applications/my-applications
Authorization: Bearer YOUR_TOKEN
```

#### Get Applications for Internship (Employer)
```http
GET /api/applications/internship/:internshipId
Authorization: Bearer YOUR_TOKEN
```

**Response (sorted by match score):**
```json
{
  "applications": [
    {
      "_id": "...",
      "matchScore": 92,
      "status": "pending",
      "applicant": {
        "name": "Jane Smith",
        "email": "jane@example.com"
      },
      "aiAnalysis": {...}
    }
  ]
}
```

#### Update Application Status (Employer)
```http
PUT /api/applications/:applicationId/status
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "status": "shortlisted",  // or "rejected", "reviewed"
  "rejectionFeedback": "We need more MongoDB experience"  // if rejected
}
```

---

## 🧪 Testing with Thunder Client / Postman

### Step 1: Register Users

**Create a Student:**
```json
POST http://localhost:5000/api/auth/register

{
  "name": "Alice Student",
  "email": "alice@student.com",
  "password": "test123",
  "role": "student"
}
```

**Create an Employer:**
```json
POST http://localhost:5000/api/auth/register

{
  "name": "Bob Recruiter",
  "email": "bob@company.com",
  "password": "test123",
  "role": "employer",
  "companyName": "Tech Innovations"
}
```

### Step 2: Login and Save Token

```json
POST http://localhost:5000/api/auth/login

{
  "email": "alice@student.com",
  "password": "test123"
}
```

Copy the `token` from response and use it in Authorization header:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Step 3: Post an Internship (as Employer)

Login as employer, then:
```json
POST http://localhost:5000/api/internships
Authorization: Bearer EMPLOYER_TOKEN

{
  "title": "React Developer Intern",
  "description": "Build modern web applications using React and Node.js",
  "requiredSkills": ["React", "JavaScript", "Node.js", "MongoDB"],
  "location": "Bangalore",
  "duration": "6 months",
  "stipend": "15000/month",
  "experienceRequired": "Fresher"
}
```

### Step 4: Upload Resume (as Student)

Create a simple PDF resume or download a sample, then:
```
POST http://localhost:5000/api/applications/upload-resume
Authorization: Bearer STUDENT_TOKEN
Content-Type: multipart/form-data

Body: 
  Form data with key "resume" and PDF file
```

### Step 5: Check Match Before Applying

```
GET http://localhost:5000/api/applications/predict-match/INTERNSHIP_ID
Authorization: Bearer STUDENT_TOKEN
```

### Step 6: Apply to Internship

```json
POST http://localhost:5000/api/applications/apply/INTERNSHIP_ID
Authorization: Bearer STUDENT_TOKEN

{
  "coverLetter": "I am excited to apply..."
}
```

### Step 7: View Applications (as Employer)

```
GET http://localhost:5000/api/applications/internship/INTERNSHIP_ID
Authorization: Bearer EMPLOYER_TOKEN
```

---

## 🐛 Common Issues & Solutions

### Issue: "Cannot connect to MongoDB"
**Solution:** 
1. Go to MongoDB Atlas → Database Access → Add user
2. Go to Network Access → Add IP Address → Allow from anywhere (0.0.0.0/0)
3. Copy connection string and replace `<password>` with actual password

### Issue: "Gemini API error"
**Solution:** 
1. Verify API key at https://aistudio.google.com/app/apikey
2. Make sure key starts with `AIza`
3. Check if you've exceeded free tier limits (60 requests/minute)

### Issue: "JWT malformed"
**Solution:** 
- Make sure you're sending: `Authorization: Bearer YOUR_TOKEN`
- No extra spaces or characters

---

## 📁 Project Structure

```
server/
├── config/          # Database and third-party configs
├── models/          # MongoDB schemas (User, Internship, Application)
├── routes/          # API endpoints
├── middleware/      # Authentication middleware
├── utils/           # AI matching logic
├── .env             # Environment variables
├── server.js        # Main entry point
└── package.json
```

---

## 🎯 Next Steps

1. ✅ Backend is complete and working
2. 🔄 **Next:** Build the React frontend
3. 🔄 Connect frontend to these API endpoints
4. 🔄 Add file upload UI for resume
5. 🔄 Create dashboards for students and employers

---

## 💡 Key Features Implemented

✅ User authentication (JWT)
✅ Resume PDF upload and text extraction
✅ AI-powered match scoring using Google Gemini
✅ Predicted match BEFORE applying
✅ AI cover letter generation
✅ Ranked applicant dashboard for employers
✅ Gap analysis and recommendations for students
✅ Rejection feedback system

---

**Ready to build the frontend? Let me know!** 🚀
