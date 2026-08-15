const express = require('express');
const router = express.Router();
const Session = require('../models/Session');
const { authenticateToken } = require('../middleware/auth');

/**
 * POST /api/history/sessions
 * Save a new chat session to MongoDB
 * 
 * Why: When user completes questions, we need to store their progress
 * Flow: Practice screen → API call → MongoDB Session collection
 */
router.post('/sessions', authenticateToken, async (req, res) => {
  try {
    const { category, questions } = req.body;
    const userId = req.userId;
    
    // Validate required fields
    if (!category || !questions || !Array.isArray(questions)) {
      return res.status(400).json({ 
        error: 'Missing required fields: category and questions array' 
      });
    }

    // Create new session object
    const sessionData = {
      userId,
      category,
      title: `${category} Interview`,
      subtitle: questions[0]?.question?.substring(0, 50) + '...' || 'Practice session',
      questions: questions.map(q => ({
        question: q.question,
        answer: q.answer,
        feedback: q.feedback,
        timestamp: q.timestamp || new Date()
      })),
      totalQuestions: questions.length
    };

    // Save to MongoDB - avgScore is calculated automatically by schema middleware
    const session = new Session(sessionData);
    const savedSession = await session.save();

    console.log(`✅ Saved session to MongoDB: ${savedSession.title} with ${savedSession.totalQuestions} questions`);
    
    res.json({ 
      success: true, 
      session: savedSession,
      message: 'Session saved successfully' 
    });

  } catch (error) {
    console.error('❌ Error saving session to MongoDB:', error);
    res.status(500).json({ 
      error: 'Failed to save session',
      details: error.message 
    });
  }
});

/**
 * GET /api/history/sessions
 * Retrieve chat sessions from MongoDB
 * 
 * Why: Dashboard needs to show recent history
 * Flow: Dashboard loads → API call → MongoDB Session collection → Display history
 */
router.get('/sessions', authenticateToken, async (req, res) => {
  try {
    const { limit } = req.query;
    const userId = req.userId;
    
    // Validate that userId is present (should be guaranteed by auth middleware)
    if (!userId) {
      return res.status(401).json({ 
        error: 'User ID not found',
        message: 'Authentication required' 
      });
    }
    
    // Build query for user's sessions
    const query = { userId };
    
    // Find sessions with optional limit, sorted by newest first
    let sessions = await Session.find(query)
      .sort({ createdAt: -1 })
      .limit(limit ? parseInt(limit) : 0);

    console.log(`📋 Retrieved ${sessions.length} sessions from MongoDB for user: ${userId}`);
    
    res.json({ 
      success: true,
      sessions,
      total: sessions.length 
    });

  } catch (error) {
    console.error('❌ Error retrieving sessions from MongoDB:', error);
    res.status(500).json({ 
      error: 'Failed to retrieve sessions',
      details: error.message 
    });
  }
});

/**
 * GET /api/history/sessions/:id
 * Get a specific session by ID from MongoDB
 * 
 * Why: When user taps on history item, show full conversation
 * Flow: User taps history → API call → MongoDB Session collection → Display full session
 */
router.get('/sessions/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    
    // Find session by ID and user ID (security check)
    const session = await Session.findOne({ _id: id, userId });
    
    if (!session) {
      return res.status(404).json({ 
        error: 'Session not found',
        id 
      });
    }

    console.log(`🔍 Retrieved session from MongoDB: ${session.title}`);
    
    res.json({ 
      success: true,
      session 
    });

  } catch (error) {
    console.error('❌ Error retrieving session from MongoDB:', error);
    res.status(500).json({ 
      error: 'Failed to retrieve session',
      details: error.message 
    });
  }
});

/**
 * DELETE /api/history/sessions/:id
 * Delete a specific session from MongoDB
 * 
 * Why: Allow users to clean up their history
 * Flow: User deletes → API call → Remove from MongoDB → Update display
 */
router.delete('/sessions/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;
    
    // Delete session by ID and user ID (security check)
    const result = await Session.deleteOne({ _id: id, userId });
    
    if (result.deletedCount === 0) {
      return res.status(404).json({ 
        error: 'Session not found',
        id 
      });
    }

    console.log(`🗑️ Deleted session from MongoDB: ${id}`);
    
    res.json({ 
      success: true,
      message: 'Session deleted successfully' 
    });

  } catch (error) {
    console.error('❌ Error deleting session from MongoDB:', error);
    res.status(500).json({ 
      error: 'Failed to delete session',
      details: error.message 
    });
  }
});

module.exports = router;
