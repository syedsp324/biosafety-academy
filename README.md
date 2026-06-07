# BioSafe Academy — Full-Stack Biosafety Training Platform

BioSafe Academy is a professional, research-oriented training platform for Biosafety Level (BSL) laboratory compliance, equipment procedures, and biological threat response management. 

It is implemented as a full-stack web application with React + Vite frontend, Node + Express backend, Tailwind CSS styling, and Firebase integration (Auth + Firestore).

---

## Technical Stack
- **Frontend**: React 18, Vite, React Router v6, Tailwind CSS v3
- **Backend**: Node.js, Express.js, Firebase Admin SDK
- **Database**: Google Firebase Firestore
- **Authentication**: Firebase Authentication (Demo Mode Fallback)
- **AI Integration**: Groq Llama3 API (routed securely via backend)

---

## Project Folder Structure

```
biosafety/
├── package.json              # Root package descriptor & execution scripts
├── README.md                 # Setup, documentation, and API guides
├── .gitignore                # Git exclusions (dependencies, environment files)
├── biosafe_academy.html       # Legacy single-file HTML version (preserved)
├── backend/                  # Node.js + Express API
│   ├── package.json          # Backend package dependencies
│   ├── server.js             # Express app & mock database fallback logic
│   ├── mock_db.json          # Local file-based JSON DB for instant Demo Mode
│   ├── .env.example          # Sample environment variables
│   ├── config/
│   │   └── firebase.js       # Firebase Admin initialization logic
│   └── routes/
│       ├── auth.js           # Credentials handler (Name + Roll No)
│       ├── users.js          # Profiles, XP, and leaderboards
│       ├── quiz.js           # Quiz attempts & question analytics
│       ├── simulator.js      # Groq API secure proxy
│       ├── classifier.js     # Pathogen BSL risk calculations
│       ├── certificates.js   # Module completion status & cert logs
│       └── admin.js          # Aggregated dashboard metrics & logs
└── frontend/                 # React client
    ├── package.json          # Frontend packages
    ├── index.html            # SPA entry HTML
    ├── vite.config.js        # Vite configs & API proxy rules
    ├── tailwind.config.js    # Design system palette and styles
    ├── postcss.config.js     # CSS postprocessing
    └── src/
        ├── main.jsx          # React app mounter
        ├── index.css         # Tailwind directives & transitions
        ├── App.jsx           # App layout, AuthProvider, and Routes
        ├── firebase.js       # Client Firebase SDK setup
        ├── components/       # Reusable React components
        │   ├── Navbar.jsx    # Responsive top header
        │   ├── Sidebar.jsx   # Page navigator & user tracker
        │   ├── ProgressCard.jsx  # Hero dashboard metric panel
        │   ├── ModuleCard.jsx # Syllabus card with individual progress
        │   ├── QuizCard.jsx   # Renders quiz options & instant feedbacks
        │   ├── ScoreChart.jsx # Performance over time charts (SVG)
        │   ├── Leaderboard.jsx# Top XP ranking panel
        │   └── AIResponsePanel.jsx # Upgraded Multi-Score simulator panel
        ├── pages/            # Core views
        │   ├── LoginPage.jsx # Name + Roll No + Dept registration
        │   ├── DashboardPage.jsx # Core analytics and quick tasks
        │   ├── TrainingPage.jsx  # Module list & syllabus review
        │   ├── QuizPage.jsx  # Interactive quiz layout
        │   ├── SimulatorPage.jsx # Emergency evaluator UI
        │   ├── RiskClassifierPage.jsx # Pathogen BSL classifier
        │   ├── ResultsPage.jsx   # Logs of quizzes and simulator reports
        │   ├── CertificatePage.jsx # Printable certified completion badge
        │   ├── AdminPage.jsx     # Teacher analysis metrics panel
        │   └── SettingsPage.jsx  # Profile configuration settings
        └── utils/
            └── api.js        # Shared API Fetch utility with JWT interceptors
```

---

## Setup & Running Guide

### Quick Start (Demo Mode - No Firebase Configuration Required)
The project is configured to run out-of-the-box in **Demo Mode**. It will automatically fallback to a file-based JSON database (`mock_db.json`) and mock AI responses if no Firebase keys are detected.

1. **Install Dependencies** (from the workspace root):
   ```bash
   npm install
   ```
2. **Start the Development Servers**:
   ```bash
   npm run dev
   ```
3. **Access the Application**:
   Open browser to `http://localhost:5173`.
   - The backend runs on `http://localhost:5000` (proxied by Vite automatically).
   - Use any Name, Roll Number, Department, and Semester to log in!

---

### Production Setup (Firebase + Groq Integration)

#### 1. Setup Firebase Configuration
1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Cloud Firestore** and **Firebase Authentication**.
3. Create a Service Account:
   - Go to Project Settings -> Service Accounts.
   - Click **Generate New Private Key**. Download the JSON file and place it in `backend/config/serviceAccountKey.json` (or set its content in environment variables).

#### 2. Create Backend Environment Variables
Create a `.env` file inside the `backend/` directory:
```env
PORT=5000
GROQ_API_KEY=your-actual-groq-key-here
# Optional: Set Firebase Admin variables directly if not using serviceAccountKey.json
# FIREBASE_PROJECT_ID=your-project-id
# FIREBASE_CLIENT_EMAIL=your-client-email
# FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."
```

#### 3. Create Frontend Environment Variables
Create a `.env` file inside the `frontend/` directory with client configuration credentials:
```env
VITE_USE_FIREBASE=true
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-auth-domain
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-storage-bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

---

## Database Schema (Firestore Collections)

### 1. `users`
Tracks user credentials, registration details, active status, and aggregate scores.
- Document ID: `uid` (matching Auth UID or custom Roll Number hash)
```json
{
  "name": "Jane Doe",
  "rollNumber": "BIO-2026-004",
  "department": "Biosafety & Virology",
  "semester": "Semester 4",
  "xp": 340,
  "scenariosCompleted": 3,
  "streak": 7,
  "lastActiveDate": "2026-06-07T14:00:00.000Z",
  "completedModules": ["module-0", "module-1"],
  "isAdmin": false,
  "createdAt": "2026-06-01T08:30:00.000Z"
}
```

### 2. `quizAttempts`
Saves individual quiz scores for analytics.
- Document ID: Auto-generated
```json
{
  "uid": "BIO-2026-004",
  "moduleTitle": "🛡️ PPE Usage — Module 1",
  "score": 100,
  "correctAnswersCount": 5,
  "totalQuestionsCount": 5,
  "timestamp": "2026-06-07T14:10:00.000Z"
}
```

### 3. `simulatorAttempts`
Stores in-depth emergency responses and the AI multi-score evaluations.
- Document ID: Auto-generated
```json
{
  "uid": "BIO-2026-004",
  "scenarioTitle": "Culture spill",
  "bsl": "BSL-2",
  "userResponse": "I would immediately alert nearby personnel, don a face shield...",
  "score": 85,
  "grade": "Excellent",
  "feedback": {
    "completeness_score": 90,
    "accuracy_score": 85,
    "risk_mitigation_score": 80,
    "communication_score": 90,
    "correct_steps": ["Alerted personnel immediately", "Donned face shield", "Contained liquid flow"],
    "missed_steps": ["Should wait 20 minutes before returning for autoclave disposal bags"],
    "key_rule": "Always contain flow direction before applying direct disinfectants."
  },
  "xpEarned": 30,
  "timestamp": "2026-06-07T14:20:00.000Z"
}
```

### 4. `classifications`
Stores BSL risk classification history.
- Document ID: Auto-generated
```json
{
  "uid": "BIO-2026-004",
  "pathogenName": "Ebola Virus",
  "transmissionMode": "Aerosol",
  "mortalityRate": "High",
  "treatmentAvailability": "No",
  "vaccineAvailability": "No",
  "recommendedBsl": "BSL-4",
  "riskScore": 95,
  "ppeRecommendation": "Positive pressure suit (hazmat), double gloves, PAPR.",
  "containmentRecommendation": "Class III BSC, separate air supply, isolated building containment.",
  "timestamp": "2026-06-07T14:25:00.000Z"
}
```

### 5. `certificates`
Registers verified credentials.
- Document ID: `uid`
```json
{
  "uid": "BIO-2026-004",
  "userName": "Jane Doe",
  "completedModules": ["module-0", "module-1", "module-2", "module-3"],
  "totalXp": 450,
  "issuedAt": "2026-06-07T14:30:00.000Z",
  "certCode": "CERT-901f-7314"
}
```

---

## API Endpoints Reference

### 1. Authentication
- `POST /api/auth/login`
  - Body: `{ name, rollNumber, department, semester }`
  - Returns: `{ user, token }`

### 2. User Profiles
- `GET /api/users/profile`
  - Headers: `Authorization: Bearer <token>`
  - Returns: Current user object.
- `GET /api/users/leaderboard`
  - Returns: `[ { name, xp, department } ]`

### 3. Quiz Attempts
- `POST /api/quiz/attempts`
  - Headers: `Authorization: Bearer <token>`
  - Body: `{ moduleTitle, score, correctAnswersCount, totalQuestionsCount }`
  - Returns: `{ success, xpEarned, user }`

### 4. AI Scenario Simulator
- `POST /api/simulator/evaluate`
  - Headers: `Authorization: Bearer <token>`
  - Body: `{ scenarioIndex, response, apiKeyOverride }`
  - Returns: Upgraded 4-score AI evaluation object.

### 5. Risk Classifier
- `POST /api/classifier/classify`
  - Headers: `Authorization: Bearer <token>`
  - Body: `{ pathogenName, transmissionMode, mortalityRate, treatmentAvailability, vaccineAvailability }`
  - Returns: Recommended BSL level, Risk Score, PPE, and Containment suggestions.

### 6. Certificates
- `GET /api/certificates`
  - Headers: `Authorization: Bearer <token>`
  - Returns: Current certificate details or a message if locked.

### 7. Teacher / Admin
- `GET /api/admin/metrics`
  - Headers: `Authorization: Bearer <token>` (Must be Admin)
  - Returns: Aggregated cohort statistics, activity logs, most missed questions, and common mistakes.
- `GET /api/admin/research-dataset`
  - Headers: `Authorization: Bearer <token>` (Must be Admin)
  - Returns: Pseudonymous dataset of all research logs (raw JSON/CSV export source).
- `GET /api/admin/research-analytics`
  - Headers: `Authorization: Bearer <token>` (Must be Admin)
  - Returns: Statistical analysis (Pearson correlation coefficient, attempt progression curves, and score distributions).
