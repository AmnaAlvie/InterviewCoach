const express = require('express');
const { analyzeResponse, analyzeSession } = require('../services/aiService');
const router = express.Router();

/**
 * POST /api/interview/analyze-response
 * Analyze a single interview response
 */
router.post('/analyze-response', async (req, res) => {
  try {
    const { question, answer, category } = req.body;

    // Validation
    if (!question || !answer) {
      return res.status(400).json({
        error: 'Question and answer are required',
        success: false
      });
    }

    console.log(`Analyzing response for category: ${category}`);
    console.log(`Question: ${question.substring(0, 100)}...`);
    console.log(`Answer: ${answer.substring(0, 100)}...`);

    // Get AI analysis
    const result = await analyzeResponse(question, answer, category);

    res.json({
      success: result.success,
      feedback: result.feedback,
      error: result.error || null,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Analyze response error:', error);
    res.status(500).json({
      error: 'Internal server error',
      success: false,
      message: error.message
    });
  }
});

/**
 * POST /api/interview/generate-followup
 * Generate follow-up questions based on user's answer
 */
router.post('/generate-followup', async (req, res) => {
  try {
    const { originalQuestion, userAnswer, category } = req.body;

    // Validation
    if (!originalQuestion || !userAnswer) {
      return res.status(400).json({
        error: 'Original question and user answer are required',
        success: false
      });
    }

    console.log(`Generating follow-up for category: ${category}`);
    console.log(`Original Question: ${originalQuestion.substring(0, 100)}...`);
    console.log(`User Answer: ${userAnswer.substring(0, 100)}...`);

    // Get follow-up questions from AI service
    const { generateFollowUpQuestions } = require('../services/aiService');
    const result = await generateFollowUpQuestions(originalQuestion, userAnswer, category);

    res.json({
      success: result.success,
      followUpQuestions: result.followUpQuestions,
      error: result.error || null,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Generate follow-up error:', error);
    res.status(500).json({
      error: 'Internal server error',
      success: false,
      message: error.message
    });
  }
});

/**
 * POST /api/interview/generate-personalized
 * Generate personalized questions based on resume data
 */
router.post('/generate-personalized', async (req, res) => {
  try {
    const { resumeData, category } = req.body;

    // Validation
    if (!resumeData || !category) {
      return res.status(400).json({
        error: 'Resume data and category are required',
        success: false
      });
    }

    console.log(`Generating personalized questions for category: ${category}`);

    // Get personalized questions from AI service
    const { generatePersonalizedQuestions } = require('../services/aiService');
    const result = await generatePersonalizedQuestions(resumeData, category);

    res.json({
      success: result.success,
      questions: result.questions,
      error: result.error || null,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Generate personalized questions error:', error);
    res.status(500).json({
      error: 'Internal server error',
      success: false,
      message: error.message
    });
  }
});

/**
 * POST /api/interview/analyze-session
 * Analyze complete interview session
 */
router.post('/analyze-session', async (req, res) => {
  try {
    const { responses, sessionDuration } = req.body;

    // Validation
    if (!responses || !Array.isArray(responses) || responses.length === 0) {
      return res.status(400).json({
        error: 'Responses array is required and must not be empty',
        success: false
      });
    }

    console.log(`Analyzing session with ${responses.length} responses`);
    console.log(`Session duration: ${sessionDuration} seconds`);

    // Get AI session analysis
    const result = await analyzeSession(responses);

    res.json({
      success: result.success,
      sessionFeedback: result.sessionFeedback,
      sessionStats: {
        totalQuestions: responses.length,
        duration: sessionDuration,
        completedAt: new Date().toISOString()
      },
      error: result.error || null
    });

  } catch (error) {
    console.error('Analyze session error:', error);
    res.status(500).json({
      error: 'Internal server error',
      success: false,
      message: error.message
    });
  }
});

/**
 * GET /api/interview/test
 * Test endpoint to verify API is working
 */
router.get('/test', (req, res) => {
  res.json({
    message: 'Interview AI API is working! 🤖',
    endpoints: [
      'POST /api/interview/analyze-response - Analyze single response',
      'POST /api/interview/analyze-session - Analyze complete session'
    ],
    timestamp: new Date().toISOString()
  });
});

module.exports = router;