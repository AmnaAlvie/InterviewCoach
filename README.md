# Interview Coach

Interview Coach is a full-stack interview practice app with a React Native frontend, a Node.js API, and a lightweight Python transcription service. It helps users practice responses, upload resumes, generate interview questions, and review feedback from AI-powered coaching.

The app is designed to help job seekers practice real interview scenarios in one place. Users can upload a resume, generate personalized questions, record or transcribe answers, and review AI feedback to improve over time.

## What’s Included

- Expo React Native app for mobile and web
- Express API for authentication, interview analysis, history, and resume handling
- Flask transcription service for audio-to-text support
- AI feedback and question generation powered by Gemini in the backend




## Screenshots

### Home Screen

<img src="docs/images/img.png" alt="Home screen" width="300" />

### Practice Mode

<img src="docs/images/img1.png" alt="Practice mode" width="300" />

### Resume Upload

<img src="docs/images/img3.png" alt="Resume upload" width="300" />

### Interview Feedback

<img src="docs/images/img2.png" alt="Interview feedback" width="300" />

## Project Structure

```
interview-coach/
├── docs/
│   └── images/       # Put README screenshots here
├── frontend/          # Expo app
├── backend/           # Node.js API server
├── whisper-service/   # Python transcription service
└── README.md
```

## Requirements

- Node.js 18+ recommended
- npm
- Python 3.10+ for the whisper service
- MongoDB connection for the backend
- A valid API key for the AI features used by the backend

## Setup

### 1. Backend

From the project root:

```powershell
cd backend
npm install
copy .env.example .env
npm run dev
```

The backend runs on `http://localhost:3000` by default.

### 2. Frontend

In a new terminal:

```powershell
cd frontend
npm install
npm start
```

Useful Expo commands:

- `npm run android`
- `npm run ios`
- `npm run web`

### 3. Whisper Service

In another terminal:

```powershell
cd whisper-service
python -m pip install -r requirements.txt
python app.py
```

The transcription service runs on `http://localhost:5000`.

## Environment Variables

The backend reads the following environment variables:

- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret used for auth tokens
- `JWT_EXPIRES_IN` - Token lifetime, defaults to `7d`
- `OPENAI_API_KEY` - Used for transcription-related routes and API checks
- `GEMINI_API_KEY` - Used by the interview coaching AI service
- `PORT` - Backend port, defaults to `3000`

If a variable is missing, the backend falls back to a local default where possible.





## License

ISC
