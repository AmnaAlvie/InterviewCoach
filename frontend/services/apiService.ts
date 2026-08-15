// API configuration
const API_BASE_URL = 'http://192.168.1.20:3000/api';


// Alternative IPs to try if main one fails
const ALTERNATIVE_IPS = [
  'http://192.168.1.21:3000/api',
  'http://192.168.203.1:3000/api', 
  'http://192.168.231.1:3000/api',
  'http://localhost:3000/api'
];

// Helper function to find working API URL
const findWorkingApiUrl = async () => {
  for (const baseUrl of ALTERNATIVE_IPS) {
    try {
      const response = await fetch(`${baseUrl}/interview/test`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      if (response.ok) {
        return baseUrl;
      }
    } catch (error) {
      // Continue to next IP
    }
  }
  throw new Error('No working API URL found');
};

// API service for calling backend
export const apiService = {
  // Analyze single interview response
  analyzeResponse: async (question: string, answer: string, category: string) => {
    try {
      const workingUrl = await findWorkingApiUrl();
      console.log(`📡 Using API URL: ${workingUrl}`);
      
      const response = await fetch(`${workingUrl}/interview/analyze-response`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question,
          answer,
          category
        }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('API Error:', error);
      return {
        success: false,
        error: 'Failed to connect to AI service',
        feedback: {
          overallScore: 6,
          strengths: ['You provided a response'],
          improvements: ['AI analysis unavailable'],
          actionableTips: ['Keep practicing'],
          exampleResponse: 'Focus on clear responses',
          coachMessage: 'Great effort! AI feedback temporarily unavailable.',
        }
      };
    }
  },

  // Analyze complete session
  analyzeSession: async (responses: any[], sessionDuration: number) => {
    try {
      const workingUrl = await findWorkingApiUrl();
      
      const response = await fetch(`${workingUrl}/interview/analyze-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          responses,
          sessionDuration
        }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Session API Error:', error);
      return {
        success: false,
        error: 'Failed to analyze session',
        sessionFeedback: {
          overallSessionScore: 7,
          sessionStrengths: ['Completed practice session'],
          sessionImprovements: ['Continue practicing'],
          nextSteps: ['Schedule another session'],
          motivationalMessage: 'Great job practicing!',
        }
      };
    }
  },

  // Test API connection
  testConnection: async () => {
    // Try each IP address until one works
    for (const baseUrl of ALTERNATIVE_IPS) {
      try {
        console.log(`🧪 Testing connection to: ${baseUrl}`);
        const response = await fetch(`${baseUrl}/interview/test`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        const data = await response.json();
        console.log(`✅ Success with: ${baseUrl}`, data);
        return { ...data, workingUrl: baseUrl };
      } catch (error) {
        console.log(`❌ Failed with: ${baseUrl}`, error instanceof Error ? error.message : 'Unknown error');
      }
    }
    
    console.error('❌ All IP addresses failed');
    return { success: false, error: 'Cannot connect to backend with any IP address' };
  }
};