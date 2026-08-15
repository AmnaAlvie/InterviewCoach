// const express = require('express');
// const multer = require('multer');
// const OpenAI = require('openai');
// const fs = require('fs');
// const path = require('path');

// const router = express.Router();

// // Initialize OpenAI client
// const openai = new OpenAI({
//   apiKey: process.env.OPENAI_API_KEY
// });

// // Configure multer for file uploads
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     const uploadDir = path.join(__dirname, '../../uploads');
//     // Create uploads directory if it doesn't exist
//     if (!fs.existsSync(uploadDir)) {
//       fs.mkdirSync(uploadDir, { recursive: true });
//     }
//     cb(null, uploadDir);
//   },
//   filename: (req, file, cb) => {
//     // Generate unique filename with timestamp
//     const uniqueName = `audio-${Date.now()}-${Math.round(Math.random() * 1E9)}.${file.originalname.split('.').pop()}`;
//     cb(null, uniqueName);
//   }
// });

// const upload = multer({
//   storage,
//   limits: {
//     fileSize: 25 * 1024 * 1024, // 25MB limit (Whisper API limit)
//   },
//   fileFilter: (req, file, cb) => {
//     // Accept audio files
//     const allowedMimes = [
//       'audio/mpeg',
//       'audio/mp4',
//       'audio/wav',
//       'audio/webm',
//       'audio/ogg',
//       'audio/flac',
//       'audio/x-m4a'
//     ];
    
//     if (allowedMimes.includes(file.mimetype)) {
//       cb(null, true);
//     } else {
//       cb(new Error('Invalid file type. Please upload an audio file.'), false);
//     }
//   }
// });

// // POST /api/transcription/audio
// router.post('/audio', upload.single('audio'), async (req, res) => {
//   try {
//     console.log('🎤 Received audio transcription request');
    
//     if (!req.file) {
//       return res.status(400).json({ 
//         success: false, 
//         error: 'No audio file provided' 
//       });
//     }

//     const audioFilePath = req.file.path;
//     console.log('📁 Audio file saved to:', audioFilePath);

//     // Check if OpenAI API key is configured
//     if (!process.env.OPENAI_API_KEY) {
//       // Clean up the uploaded file
//       fs.unlinkSync(audioFilePath);
//       return res.status(500).json({
//         success: false,
//         error: 'OpenAI API key not configured'
//       });
//     }

//     try {
//       // Transcribe audio using Whisper API
//       console.log('🔄 Transcribing audio with Whisper...');
      
//       const transcription = await openai.audio.transcriptions.create({
//         file: fs.createReadStream(audioFilePath),
//         model: 'whisper-1',
//         language: 'en', // Force English for interview practice
//         response_format: 'json',
//         temperature: 0.2 // Lower temperature for more consistent transcription
//       });

//       // Clean up the uploaded file
//       fs.unlinkSync(audioFilePath);

//       console.log('✅ Transcription completed:', transcription.text);

//       res.json({
//         success: true,
//         transcription: transcription.text,
//         duration: req.file.size, // Approximate duration info
//         filename: req.file.originalname
//       });

//     } catch (whisperError) {
//       console.error('❌ Whisper API error:', whisperError);
      
//       // Clean up the uploaded file
//       if (fs.existsSync(audioFilePath)) {
//         fs.unlinkSync(audioFilePath);
//       }

//       res.status(500).json({
//         success: false,
//         error: 'Failed to transcribe audio',
//         details: whisperError.message
//       });
//     }

//   } catch (error) {
//     console.error('❌ Transcription endpoint error:', error);
    
//     // Clean up the uploaded file if it exists
//     if (req.file && fs.existsSync(req.file.path)) {
//       fs.unlinkSync(req.file.path);
//     }

//     res.status(500).json({
//       success: false,
//       error: 'Internal server error',
//       details: error.message
//     });
//   }
// });

// // GET /api/transcription/status - Health check
// router.get('/status', (req, res) => {
//   const hasApiKey = !!process.env.OPENAI_API_KEY;
  
//   res.json({
//     success: true,
//     whisperAvailable: hasApiKey,
//     message: hasApiKey ? 'Whisper transcription ready' : 'OpenAI API key required'
//   });
// });

// module.exports = router;









const express = require('express');
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../../uploads');
    // Create uploads directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename with timestamp and preserve extension
    const extension = file.originalname.split('.').pop() || 'm4a';
    const uniqueName = `audio-${Date.now()}-${Math.round(Math.random() * 1E9)}.${extension}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept audio files including M4A
    const allowedMimes = [
      'audio/mpeg',
      'audio/mp4',
      'audio/wav',
      'audio/webm',
      'audio/ogg',
      'audio/flac',
      'audio/x-m4a',
      'audio/mp3',
      'audio/m4a'
    ];
    
    if (allowedMimes.includes(file.mimetype) || file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Please upload an audio file.'), false);
    }
  }
});

// POST /api/transcription/audio
router.post('/audio', authenticateToken, upload.single('audio'), async (req, res) => {
  let audioFilePath = null;
  
  try {
    console.log('🎤 Received audio transcription request');
    console.log('👤 User ID:', req.userId);
    
    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        error: 'No audio file provided' 
      });
    }

    audioFilePath = req.file.path;
    console.log('📁 Audio file saved to:', audioFilePath);
    console.log('📊 File size:', req.file.size, 'bytes');
    console.log('📝 MIME type:', req.file.mimetype);

    // Check if file is too small (likely silent or corrupted)
    if (req.file.size < 1000) {
      fs.unlinkSync(audioFilePath);
      return res.status(400).json({
        success: false,
        error: 'Audio file is too small. Please record at least 1 second of audio.'
      });
    }

    // Check if OpenAI API key is configured
    if (!process.env.OPENAI_API_KEY) {
      fs.unlinkSync(audioFilePath);
      return res.status(500).json({
        success: false,
        error: 'OpenAI API key not configured. Please add OPENAI_API_KEY to your .env file.'
      });
    }

    try {
      // Transcribe audio using Whisper API
      console.log('🔄 Transcribing audio with Whisper...');
      
      const transcription = await openai.audio.transcriptions.create({
        file: fs.createReadStream(audioFilePath),
        model: 'whisper-1',
        language: 'en', // Force English for interview practice
        response_format: 'json',
        temperature: 0.2, // Lower temperature for more consistent transcription
        prompt: 'This is an interview practice response.' // Context hint for better transcription
      });

      // Clean up the uploaded file
      fs.unlinkSync(audioFilePath);

      console.log('✅ Transcription completed');
      console.log('📝 Text length:', transcription.text.length);
      console.log('📝 Preview:', transcription.text.substring(0, 100));

      // Check if transcription is empty or too short
      if (!transcription.text || transcription.text.trim().length < 3) {
        return res.status(400).json({
          success: false,
          error: 'No speech detected in the audio. Please speak clearly and ensure your microphone is working.'
        });
      }

      res.json({
        success: true,
        text: transcription.text.trim(),
        transcription: transcription.text.trim(), // For backward compatibility
        duration: Math.round(req.file.size / 16000), // Rough estimate
        filename: req.file.originalname,
        timestamp: new Date().toISOString()
      });

    } catch (whisperError) {
      console.error('❌ Whisper API error:', whisperError);
      
      // Clean up the uploaded file
      if (fs.existsSync(audioFilePath)) {
        fs.unlinkSync(audioFilePath);
      }

      // Handle specific Whisper API errors
      let errorMessage = 'Failed to transcribe audio';
      if (whisperError.message?.includes('speech')) {
        errorMessage = 'No clear speech detected. Please speak louder and more clearly.';
      } else if (whisperError.message?.includes('rate limit')) {
        errorMessage = 'Too many requests. Please wait a moment and try again.';
      } else if (whisperError.message?.includes('invalid')) {
        errorMessage = 'Invalid audio format. Please try recording again.';
      }

      res.status(400).json({
        success: false,
        error: errorMessage,
        details: whisperError.message
      });
    }

  } catch (error) {
    console.error('❌ Transcription endpoint error:', error);
    
    // Clean up the uploaded file if it exists
    if (audioFilePath && fs.existsSync(audioFilePath)) {
      fs.unlinkSync(audioFilePath);
    }

    res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message
    });
  }
});

// Update the upload endpoint to match the frontend call
router.post('/', authenticateToken, upload.single('audio'), async (req, res) => {
  try {
    console.log('🎤 Transcription request received');
    console.log('👤 User ID:', req.user?.id);
    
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
    
    const language = req.body.language || 'en';
    console.log('🌐 Transcription language:', language);
    
    // Forward to Whisper service
    console.log('📡 Forwarding to Whisper service...');
    
    const formData = new FormData();
    formData.append('audio', fs.createReadStream(req.file.path), {
      filename: req.file.originalname,
      contentType: req.file.mimetype
    });
    formData.append('language', language);
    
    const whisperResponse = await axios.post('http://localhost:5000/transcribe', formData, {
      headers: {
        ...formData.getHeaders(),
      },
      timeout: 30000 // 30 second timeout
    });
    
    // Clean up uploaded file
    fs.unlink(req.file.path, (err) => {
      if (err) console.error('Error deleting temp file:', err);
    });
    
    if (whisperResponse.data.success) {
      console.log('✅ Transcription successful');
      console.log('📝 Text length:', whisperResponse.data.text?.length || 0);
      
      res.json({
        success: true,
        text: whisperResponse.data.text,
        language_detected: whisperResponse.data.language_detected,
        language_probability: whisperResponse.data.language_probability
      });
    } else {
      console.error('❌ Whisper service error:', whisperResponse.data.error);
      console.error('❌ Whisper service details:', whisperResponse.data.details || 'No details');
      res.status(400).json({
        success: false,
        error: whisperResponse.data.error || 'Transcription failed',
        details: whisperResponse.data.details || {}
      });
    }
    
  } catch (error) {
    console.error('❌ Transcription error:', error.message);
    
    // Clean up file on error
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error deleting temp file:', err);
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Internal server error: ' + error.message
    });
  }
});

// GET /api/transcription/status - Health check
router.get('/status', (req, res) => {
  res.json({
    success: true,
    whisperAvailable: true,
    message: 'Faster-Whisper transcription ready',
    service: 'Faster-Whisper (Local)'
  });
});

module.exports = router;