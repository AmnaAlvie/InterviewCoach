require('dotenv').config();

console.log('🔑 API Key loaded:', process.env.OPENAI_API_KEY ? 'YES' : 'NO');
console.log('🔑 First few chars:', process.env.OPENAI_API_KEY?.substring(0, 8));
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');

// Connect to MongoDB
connectDB()

// Import routes
const interviewRoutes = require('./routes/interview');
const historyRoutes = require('./routes/history');
const authRoutes = require('./routes/auth');
const resumeRoutes = require('./routes/resume');
//const voiceRoutes = require('./routes/voice'); // New Whisper-based voice route
const transcriptionRoutes = require('./routes/transcription');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Basic route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Interview Coach API is running!',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      interview: '/api/interview'
    }
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    openaiConfigured: !!process.env.OPENAI_API_KEY
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/resume', resumeRoutes);
//app.use('/api/voice', voiceRoutes); // New free Whisper-based transcription
app.use('/api/transcription', transcriptionRoutes);

// Start server - Listen on all network interfaces (0.0.0.0)
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Interview Coach API running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`🌐 Network access: http://192.168.1.20:${PORT}/health`);
  console.log(`🔐 Auth API: http://localhost:${PORT}/api/auth`);
  console.log(`🤖 AI Interview API: http://localhost:${PORT}/api/interview/test`);
  console.log(`📚 History API: http://localhost:${PORT}/api/history`);
  console.log(`🎤 Voice API: http://localhost:${PORT}/api/voice`);
  console.log(`🎤 Transcription API: http://localhost:${PORT}/api/transcription`);
  
  // Check OpenAI configuration
  if (!process.env.OPENAI_API_KEY) {
    console.log('⚠️  WARNING: OPENAI_API_KEY not configured');
  } else {
    console.log('✅ OpenAI API configured');
  }
});