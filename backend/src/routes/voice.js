const express = require('express');
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept audio files
    if (file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed'), false);
    }
  }
});

/**
 * POST /api/voice/transcribe
 * Transcribe audio file to text using Whisper service
 * 
 * Requirements:
 * - Authentication required
 * - Audio file in multipart/form-data
 * - Whisper service running on localhost:5000
 */
router.post('/transcribe', authenticateToken, upload.single('audio'), async (req, res) => {
  try {
    console.log('🎤 Voice transcription request received');
    console.log('👤 User ID:', req.userId);
    
    // Check if audio file was provided
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No audio file provided'
      });
    }
    
    console.log('📁 Audio file details:');
    console.log('   - Original name:', req.file.originalname);
    console.log('   - Size:', req.file.size, 'bytes');
    console.log('   - MIME type:', req.file.mimetype);
    
    // Get language from request (default to English)
    let language = req.body.language || 'en';
    
    // Handle case where language comes as an array (fix for "Arrays are not supported" error)
    if (Array.isArray(language)) {
      language = language[0]; // Take the first element
    }
    
    console.log('🌐 Transcription language:', language);
    
    // Prepare form data for Whisper service
    const formData = new FormData();
    
    // Create a readable stream from the buffer for the Whisper service
    const audioStream = require('stream').Readable.from(req.file.buffer);
    audioStream.path = req.file.originalname; // Set filename for multer
    
    formData.append('audio', audioStream, {
      filename: req.file.originalname || 'recording.m4a',
      contentType: req.file.mimetype || 'audio/m4a',
      knownLength: req.file.size
    });
    formData.append('language', language);
    
    console.log('📡 Forwarding to Whisper service...');
    
    // Forward to Whisper service
    const whisperResponse = await axios.post(
      'http://localhost:5000/transcribe',
      formData,
      {
        headers: {
          ...formData.getHeaders(),
        },
        timeout: 30000, // 30 second timeout
      }
    );
    
    const result = whisperResponse.data;
    
    if (result.success) {
      console.log('✅ Transcription successful');
      console.log('📝 Text length:', result.text.length);
      console.log('📝 Preview:', result.text.substring(0, 100) + '...');
      
      res.json({
        success: true,
        text: result.text,
        language: result.language,
        model: result.model,
        timestamp: new Date().toISOString()
      });
    } else {
      console.error('❌ Whisper service returned error:', result.error);
      res.status(500).json({
        success: false,
        error: 'Transcription failed: ' + result.error
      });
    }
    
  } catch (error) {
    console.error('❌ Voice transcription error:', error);
    console.error('❌ Error details:', error.response?.data || error.message);
    
    if (error.code === 'ECONNREFUSED') {
      return res.status(503).json({
        success: false,
        error: 'Whisper service unavailable. Please make sure the Python service is running on port 5000.'
      });
    }
    
    if (error.response) {
      console.error('❌ Whisper service error response:', error.response.data);
      return res.status(error.response.status).json({
        success: false,
        error: error.response.data?.error || 'Transcription service error',
        details: error.response.data
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Internal server error: ' + error.message,
      type: error.constructor.name
    });
  }
});

/**
 * GET /api/voice/health
 * Check if Whisper service is available
 */
router.get('/health', async (req, res) => {
  try {
    const response = await axios.get('http://localhost:5000/health', {
      timeout: 5000
    });
    
    res.json({
      success: true,
      whisper_service: response.data,
      status: 'Voice transcription available'
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      error: 'Whisper service unavailable',
      details: error.message
    });
  }
});

module.exports = router;