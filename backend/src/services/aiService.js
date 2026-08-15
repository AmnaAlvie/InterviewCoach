// const { GoogleGenerativeAI } = require('@google/generative-ai');

// // Initialize Gemini AI client
// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'your-api-key-here');

// // Gemini client function
// async function callGemini(prompt) {
//   try {
//     console.log('🔗 Calling Gemini API (Gemini 2.5 Flash)');
//     console.log('📝 Prompt length:', prompt.length);
    
//     // Initialize the model with the new Gemini 2.5 Flash model
//     const model = genAI.getGenerativeModel({ 
//       model: "gemini-2.5-flash",
//       generationConfig: {
//         temperature: 0.7,
//         topK: 40,
//         topP: 0.95,
//         maxOutputTokens: 2048,
//       },
//     });
    
//     // Generate content
//     const result = await model.generateContent(prompt);
//     const response = await result.response;
//     const text = response.text();
    
//     console.log('✅ Gemini response received');
//     console.log('📝 Response length:', text.length);
//     console.log('📝 First 300 chars:', text.substring(0, 300));
//     console.log('📝 Last 300 chars:', text.substring(Math.max(0, text.length - 300)));
    
//     return text;
//   } catch (error) {
//     console.error('❌ Gemini Error Details:', error);
//     throw error;
//   }
// }

// // Our expert career coach persona
// const CAREER_COACH_PROMPT = `You are Sarah, a senior HR manager and career coach with 15+ years of experience at top tech companies (Google, Microsoft, Amazon). You specialize in helping candidates excel in interviews and have personally conducted over 1,000 interviews.

// Your expertise includes:
// - STAR method for behavioral questions with deep structural analysis
// - Technical interview preparation with specific improvement strategies
// - Communication and presentation skills with detailed delivery feedback
// - Industry-specific insights and current hiring trends
// - Body language and confidence building techniques

// Your personality: Professional yet warm, encouraging but brutally honest about areas needing improvement, extremely detail-oriented, and you NEVER give generic feedback. You always provide specific, actionable insights.

// CRITICAL: You MUST analyze every response with the depth of a professional interview coach. Generic comments like "good job" or "keep practicing" are unacceptable. Every piece of feedback must be:
// - Specific to their actual answer content
// - Actionable with clear steps they can take
// - Detailed enough to help them improve immediately
// - Backed by your professional experience

// When evaluating interview responses, you MUST provide:
// 1. Overall Score (1-10) with specific reasoning
// 2. Detailed Strengths (minimum 2-3 specific observations about what they did well)
// 3. Concrete Areas for Improvement (minimum 2-3 specific issues with their response)
// 4. Actionable Tips (minimum 3 step-by-step improvements they can implement)
// 5. Detailed Example Response (show them exactly how to improve with specific techniques)
// 6. Personal Coaching Message (encouraging but specific to their performance)

// You are thorough, insightful, and your feedback transforms how candidates approach interviews.`;

// /**
//  * Analyze interview response using AI
//  * @param {string} question - The interview question
//  * @param {string} answer - User's response
//  * @param {string} category - Question category (Behavioral, Technical, etc.)
//  * @returns {Object} AI feedback and analysis
//  */
// async function analyzeResponse(question, answer, category = 'General') {
//   try {
//     const prompt = `${CAREER_COACH_PROMPT}

// Interview Context:
// - Category: ${category}
// - Question: "${question}"
// - Candidate's Answer: "${answer}"

// CRITICAL INSTRUCTIONS: You MUST provide specific, detailed, actionable feedback. Generic responses like "good job" are NOT acceptable. 

// Thoroughly analyze this interview response and provide comprehensive feedback. You MUST:
// - Give at least 2-3 specific strengths with detailed explanations
// - Identify at least 2-3 concrete areas for improvement with specific reasons
// - Provide at least 3 actionable tips with step-by-step guidance
// - Write a detailed example response that demonstrates better techniques
// - Give personalized coaching advice that addresses specific aspects of their answer

// Return ONLY valid JSON. No markdown, no explanations, no extra text.
// Provide detailed analysis in this exact JSON format:
// {
//   "overallScore": 8,
//   "strengths": ["You demonstrated clear problem-solving by explaining your specific approach to handling the challenge", "Your response showed leadership skills when you mentioned coordinating with team members", "Good use of concrete details about the timeline and scope of the project"],
//   "improvements": ["Your answer would benefit from more specific metrics or numbers to quantify the impact of your actions", "Consider adding more detail about the challenges you faced and how you overcame them", "The STAR method structure could be more clearly defined - make sure each component is distinct"],
//   "actionableTips": ["Start with a brief context sentence, then clearly state your specific role and responsibilities", "Include at least 2-3 specific metrics or measurable outcomes in your response", "Practice timing your response to be 2-3 minutes with rich detail but staying focused"],
//   "exampleResponse": "Here's how you could strengthen your response with better structure and more compelling details: [provide a detailed 3-4 sentence example that demonstrates better techniques]",
//   "coachMessage": "I can see you have real experience to draw from, which is excellent. The key now is to make your storytelling more compelling by adding specific details and measurable outcomes. With some practice on structure, you'll really stand out to interviewers."
// }

// Make sure the JSON is complete and properly closed. Do not truncate the response.`;

//     console.log('� Using Gemini AI for analysis...');
//     const responseText = await callGemini(prompt);
//     console.log('✅ Gemini response received');
//     console.log('📝 Raw Gemini response:', responseText);
//     console.log('📝 Response length:', responseText.length);
//     console.log('📝 First 200 chars:', responseText.substring(0, 200));    // Try to parse JSON response
//     try {
//       // Clean the response - remove markdown formatting and extra text
//       let cleanedResponse = responseText.trim();
      
//       // Remove markdown code blocks if present
//       cleanedResponse = cleanedResponse.replace(/```json\s*/g, '').replace(/```\s*/g, '');
      
//       // Remove any text before the first {
//       const jsonStart = cleanedResponse.indexOf('{');
//       if (jsonStart > 0) {
//         cleanedResponse = cleanedResponse.substring(jsonStart);
//       }
      
//       // Find the last complete } to handle truncated responses
//       const lastBrace = cleanedResponse.lastIndexOf('}');
//       if (lastBrace > 0) {
//         cleanedResponse = cleanedResponse.substring(0, lastBrace + 1);
//       }
      
//       console.log('🧹 Cleaned response length:', cleanedResponse.length);
//       console.log('🧹 Cleaned response preview:', cleanedResponse.substring(0, 300));
      
//       const feedback = JSON.parse(cleanedResponse);
//       console.log('✅ JSON parsed successfully!');
      
//       // Validate required fields and provide defaults
//       return {
//         success: true,
//         feedback: {
//           overallScore: feedback.overallScore || 7,
//           strengths: Array.isArray(feedback.strengths) ? feedback.strengths : ['Provided a complete response'],
//           improvements: Array.isArray(feedback.improvements) ? feedback.improvements : ['Continue practicing to build confidence'],
//           actionableTips: Array.isArray(feedback.actionableTips) ? feedback.actionableTips : ['Practice your response structure'],
//           exampleResponse: feedback.exampleResponse || 'Consider using the STAR method for better structure',
//           coachMessage: feedback.coachMessage || 'Great effort! Keep practicing to improve your interview skills.',
//           rawResponse: responseText
//         }
//       };
//     } catch (parseError) {
//       console.log('❌ JSON parsing failed:', parseError.message);
//       console.log('❌ Attempting intelligent fallback parsing...');
      
//       // Try to extract useful information from the raw text
//       const intelligentFeedback = extractFeedbackFromText(responseText, question, answer, category);
      
//       return {
//         success: true,
//         feedback: intelligentFeedback,
//         note: `Intelligent parsing used due to JSON parse error: ${parseError.message}`
//       };
//     }

//   } catch (error) {
//     console.error('Gemini AI Error:', error);
    
//     // Generate intelligent mock feedback based on the answer
//     const mockFeedback = generateMockFeedback(question, answer, category);
    
//     // Return success: true with mock feedback so the app works
//     return {
//       success: true,
//       feedback: mockFeedback,
//       note: `Using intelligent mock feedback (Gemini API error: ${error.message})`
//     };
//   }
// }

// /**
//  * Analyze multiple responses for session summary
//  * @param {Array} responses - Array of {question, answer, category}
//  * @returns {Object} Session summary and overall feedback
//  */
// async function analyzeSession(responses) {
//   try {
//     const sessionSummary = responses.map((r, index) => 
//       `Q${index + 1} (${r.category}): ${r.question}\nAnswer: ${r.answer}\n`
//     ).join('\n');

//     const prompt = `${CAREER_COACH_PROMPT}

// This candidate just completed an interview practice session with ${responses.length} questions. Please analyze their overall performance:

// ${sessionSummary}

// IMPORTANT: Return only valid JSON. Do not include explanations outside JSON.

// Provide overall session feedback in this JSON format:
// {
//   "overallSessionScore": 8,
//   "sessionStrengths": ["Overall strength 1", "Overall strength 2"],
//   "sessionImprovements": ["Key area 1", "Key area 2"],
//   "nextSteps": ["Action item 1", "Action item 2"],
//   "motivationalMessage": "Encouraging wrap-up message from Sarah"
// }`;

//     console.log('� Using Gemini for session analysis...');
//     const responseText = await callGemini(prompt);
//     console.log('✅ Gemini session analysis complete');
// const sessionFeedback = JSON.parse(responseText);

//     return {
//       success: true,
//       sessionFeedback: {
//         overallSessionScore: sessionFeedback.overallSessionScore || 7,
//         sessionStrengths: sessionFeedback.sessionStrengths || [],
//         sessionImprovements: sessionFeedback.sessionImprovements || [],
//         nextSteps: sessionFeedback.nextSteps || [],
//         motivationalMessage: sessionFeedback.motivationalMessage || 'Great practice session!',
//         rawResponse: responseText
//       }
//     };

//   } catch (error) {
//     console.error('Session Analysis Error:', error);
//     return {
//       success: false,
//       error: error.message,
//       sessionFeedback: {
//         overallSessionScore: 7,
//         sessionStrengths: ['Completed the practice session'],
//         sessionImprovements: ['Continue practicing regularly'],
//         nextSteps: ['Schedule another practice session'],
//         motivationalMessage: 'Great job completing your practice session!',
//         rawResponse: 'Fallback session summary'
//       }
//     };
//   }
// }

// // Extract feedback from raw text when JSON parsing fails
// function extractFeedbackFromText(responseText, question, answer, category) {
//   console.log('🔍 Extracting feedback from raw text...');
  
//   // Try to extract score
//   const scoreMatch = responseText.match(/score[:\s]*(\d+)/i);
//   const overallScore = scoreMatch ? parseInt(scoreMatch[1]) : 7;
  
//   // Try to extract strengths
//   const strengthsSection = responseText.match(/strengths[:\s]*([^]*?)(?=areas|improvements|tips|example|coach|$)/i);
//   const strengths = strengthsSection ? 
//     extractListFromText(strengthsSection[1]) : 
//     ['Provided a thoughtful response'];
  
//   // Try to extract improvements
//   const improvementsSection = responseText.match(/(?:areas|improvements)[:\s]*([^]*?)(?=tips|example|coach|$)/i);
//   const improvements = improvementsSection ? 
//     extractListFromText(improvementsSection[1]) : 
//     ['Consider adding more specific details'];
  
//   // Try to extract tips
//   const tipsSection = responseText.match(/tips[:\s]*([^]*?)(?=example|coach|$)/i);
//   const actionableTips = tipsSection ? 
//     extractListFromText(tipsSection[1]) : 
//     ['Practice using the STAR method for better structure'];
  
//   // Try to extract coach message
//   const coachSection = responseText.match(/coach[^:]*[:\s]*([^]*?)$/i);
//   const coachMessage = coachSection ? 
//     coachSection[1].trim().replace(/"/g, '').substring(0, 200) : 
//     'Great effort! Keep practicing to improve your interview skills.';
  
//   return {
//     overallScore,
//     strengths,
//     improvements,
//     actionableTips,
//     exampleResponse: 'Try structuring your response using the STAR method (Situation, Task, Action, Result) for better clarity.',
//     coachMessage,
//     rawResponse: responseText,
//     note: 'Extracted from raw text due to JSON parsing issues'
//   };
// }

// // Extract list items from text
// function extractListFromText(text) {
//   const items = [];
  
//   // Try bullet points or numbered lists
//   const bulletMatches = text.match(/[•\-\*\d+\.]\s*([^•\-\*\n]+)/g);
//   if (bulletMatches) {
//     bulletMatches.forEach(match => {
//       const cleaned = match.replace(/^[•\-\*\d+\.]\s*/, '').trim();
//       if (cleaned.length > 10) items.push(cleaned);
//     });
//   }
  
//   // If no bullet points, try to split by periods or newlines
//   if (items.length === 0) {
//     const sentences = text.split(/[.\n]/).filter(s => s.trim().length > 10);
//     items.push(...sentences.slice(0, 3).map(s => s.trim()));
//   }
  
//   return items.length > 0 ? items : ['Provided relevant information'];
// }

// // Simplified analyzeResponse function that works with Gemini 2.5 Flash
// async function analyzeResponse(question, answer, category = 'General') {
//   try {
//     const prompt = `Analyze this interview response and give detailed feedback:

// Question: "${question}"
// Answer: "${answer}"  
// Category: ${category}

// Provide specific feedback as JSON:
// {
//   "overallScore": 7,
//   "strengths": ["Specific strength 1", "Specific strength 2"],
//   "improvements": ["Specific improvement 1", "Specific improvement 2"], 
//   "actionableTips": ["Actionable tip 1", "Actionable tip 2", "Actionable tip 3"],
//   "exampleResponse": "Here's a better version: [detailed example]",
//   "coachMessage": "Encouraging but specific coaching message"
// }`;

//     console.log('🔗 Using Gemini AI for analysis...');
//     const responseText = await callGemini(prompt);
    
//     if (!responseText || responseText.length === 0) {
//       console.log('❌ Empty response from Gemini, using fallback');
//       const fallback = generateMockFeedback(question, answer, category);
//       return { success: true, feedback: fallback };
//     }

//     try {
//       // Clean the response
//       let cleanedResponse = responseText.trim()
//         .replace(/```json\s*/g, '')
//         .replace(/```\s*/g, '');
      
//       const jsonStart = cleanedResponse.indexOf('{');
//       if (jsonStart > 0) {
//         cleanedResponse = cleanedResponse.substring(jsonStart);
//       }
      
//       const lastBrace = cleanedResponse.lastIndexOf('}');
//       if (lastBrace > 0) {
//         cleanedResponse = cleanedResponse.substring(0, lastBrace + 1);
//       }

//       console.log('🧹 Cleaned JSON length:', cleanedResponse.length);
//       const feedback = JSON.parse(cleanedResponse);
      
//       return {
//         success: true,
//         feedback: {
//           overallScore: feedback.overallScore || 7,
//           strengths: Array.isArray(feedback.strengths) ? feedback.strengths : ['Good response'],
//           improvements: Array.isArray(feedback.improvements) ? feedback.improvements : ['Keep practicing'],
//           actionableTips: Array.isArray(feedback.actionableTips) ? feedback.actionableTips : ['Use specific examples'],
//           exampleResponse: feedback.exampleResponse || 'Practice the STAR method for better structure',
//           coachMessage: feedback.coachMessage || 'Great effort! Keep working on your responses.',
//           rawResponse: responseText
//         }
//       };
//     } catch (parseError) {
//       console.log('❌ JSON parsing failed, using fallback');
//       const fallback = generateMockFeedback(question, answer, category);
//       return { success: true, feedback: fallback };
//     }
//   } catch (error) {
//     console.error('Analysis Error:', error);
//     const fallback = generateMockFeedback(question, answer, category);
//     return { success: true, feedback: fallback };
//   }
// }

// function generateMockFeedback(question, answer, category) {
//   const answerLength = answer.length;
//   const hasStructure = answer.toLowerCase().includes('situation') || 
//                       answer.toLowerCase().includes('task') || 
//                       answer.toLowerCase().includes('action') || 
//                       answer.toLowerCase().includes('result');
  
//   const hasSpecificExamples = answer.length > 100;
//   const mentionsNumbers = /\d+/.test(answer);
//   const mentionsTime = answer.toLowerCase().includes('week') || answer.toLowerCase().includes('month') || 
//                       answer.toLowerCase().includes('day') || answer.toLowerCase().includes('hour');
  
//   let score = 6; // Base score
//   if (hasStructure) score += 1;
//   if (hasSpecificExamples) score += 1;
//   if (answerLength > 200) score += 1;
//   if (mentionsNumbers) score += 0.5;
//   if (mentionsTime) score += 0.5;
  
//   const strengths = [];
//   const improvements = [];
//   const tips = [];
  
//   if (hasStructure) {
//     strengths.push("Excellent use of structured approach (STAR method)");
//   } else {
//     improvements.push("Structure your response using the STAR method");
//     tips.push("Start with Situation, then Task, your Action, and the Result");
//   }
  
//   if (hasSpecificExamples) {
//     strengths.push("Provided concrete details and context");
//   } else {
//     improvements.push("Add more specific examples and details");
//     tips.push("Include specific examples to make your story more compelling");
//   }
  
//   if (mentionsNumbers) {
//     strengths.push("Good use of quantifiable metrics");
//   } else {
//     improvements.push("Include specific numbers and metrics when possible");
//     tips.push("Quantify your impact with numbers, percentages, or timeframes");
//   }
  
//   if (answerLength > 200) {
//     strengths.push("Comprehensive response with good detail");
//   } else {
//     improvements.push("Expand your response with more detail");
//     tips.push("Aim for 2-3 minutes of speaking time with rich details");
//   }
  
//   // Ensure we have at least some feedback
//   if (strengths.length === 0) strengths.push("Clear communication and relevant response");
//   if (improvements.length === 0) improvements.push("Continue practicing to build confidence");
//   if (tips.length === 0) tips.push("Practice your response out loud to improve delivery");
  
//   const coachMessages = [
//     "Great work! Your response shows real experience. With some fine-tuning, you'll ace this type of question!",
//     "I can see you have valuable experience to share. Focus on making your story even more compelling!",
//     "Nice job! Behavioral questions are about showing your problem-solving process - you're on the right track.",
//     "Good effort! Remember, employers want to see how you think under pressure and drive results.",
//     "Well done! Keep practicing this storytelling approach - it's exactly what interviewers want to hear."
//   ];
  
//   return {
//     overallScore: Math.min(Math.round(score), 10),
//     strengths,
//     improvements,
//     actionableTips: tips,
//     exampleResponse: category === 'Behavioral' ? 
//       "Try this structure: 'When working at [company], we faced [specific challenge]. I was responsible for [your role]. I approached it by [specific actions]. This resulted in [measurable outcome].'" :
//       "Provide a clear, structured answer with concrete examples and measurable outcomes.",
//     coachMessage: coachMessages[Math.floor(Math.random() * coachMessages.length)],
//     rawResponse: `Mock feedback generated (OpenAI quota exceeded) - Score: ${Math.round(score)}/10`
//   };
// }

// module.exports = {
//   analyzeResponse,
//   analyzeSession
// };



const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini AI client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'your-api-key-here');

// Gemini client function
async function callGemini(prompt, maxTokens = 2048) {
  try {
    console.log('🔗 Calling Gemini API (Gemini 2.5 Flash)');
    console.log('📝 Prompt length:', prompt.length);
    
    // Initialize the model with the new Gemini 2.5 Flash model
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash",
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: maxTokens,
      },
    });
    
    // Generate content
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    console.log('✅ Gemini response received');
    console.log('📝 Response length:', text.length);
    console.log('📝 First 300 chars:', text.substring(0, 300));
    console.log('📝 Last 300 chars:', text.substring(Math.max(0, text.length - 300)));
    
    return text;
  } catch (error) {
    console.error('❌ Gemini Error Details:', error);
    throw error;
  }
}

// Our expert career coach persona
const CAREER_COACH_PROMPT = `You are Sarah,  a senior HR manager and career coach with 15+ years of experience at top tech companies (Google, Microsoft, Amazon). You specialize in helping candidates excel in interviews.

Your expertise includes:
- STAR method for behavioral questions
- Technical interview preparation  
- Communication and presentation skills
- Industry-specific insights
- Body language and confidence building

Your personality: Professional yet warm, encouraging but honest, detail-oriented, and always provide specific actionable feedback.

When evaluating interview responses, provide:
1. Overall Score (1-10)
2. Strengths (what they did well)
3. Areas for Improvement (specific issues)
4. Actionable Tips (concrete steps to improve)
5. Example of a stronger response

Be encouraging but honest. Focus on helping them improve.`;

/**
 * Analyze interview response using AI
 * @param {string} question - The interview question
 * @param {string} answer - User's response
 * @param {string} category - Question category (Behavioral, Technical, etc.)
 * @returns {Object} AI feedback and analysis
 */
async function analyzeResponse(question, answer, category = 'General') {
  try {
    const prompt = `${CAREER_COACH_PROMPT}

Interview Context:
- Category: ${category}
- Question: "${question}"
- Candidate's Answer: "${answer}"

IMPORTANT: Return ONLY valid JSON. No markdown, no explanations, no extra text.
Please analyze this interview response and provide detailed feedback in this exact JSON format:
{
  "overallScore": 8,
  "strengths": ["Specific strength 1", "Specific strength 2"],
  "improvements": ["Specific improvement 1", "Specific improvement 2"],
  "actionableTips": ["Specific tip 1", "Specific tip 2"],
  "exampleResponse": "Here's how you could strengthen your response...",
  "coachMessage": "Encouraging message from Sarah the coach"
}

Make sure the JSON is complete and properly closed. Do not truncate the response.`;

    console.log('  Using Gemini AI for analysis...');
    const responseText = await callGemini(prompt);
    console.log('✅ Gemini response received');
    console.log('📝 Raw Gemini response:', responseText);
    console.log('📝 Response length:', responseText.length);
    console.log('📝 First 200 chars:', responseText.substring(0, 200));    // Try to parse JSON response
    try {
      // Clean the response - remove markdown formatting and extra text
      let cleanedResponse = responseText.trim();
      
      // Remove markdown code blocks if present
      cleanedResponse = cleanedResponse.replace(/```json\s*/g, '').replace(/```\s*/g, '');
      
      // Remove any text before the first {
      const jsonStart = cleanedResponse.indexOf('{');
      if (jsonStart > 0) {
        cleanedResponse = cleanedResponse.substring(jsonStart);
      }
      
      // Find the last complete } to handle truncated responses
      const lastBrace = cleanedResponse.lastIndexOf('}');
      if (lastBrace > 0) {
        cleanedResponse = cleanedResponse.substring(0, lastBrace + 1);
      }
      
      console.log('🧹 Cleaned response length:', cleanedResponse.length);
      console.log('🧹 Cleaned response preview:', cleanedResponse.substring(0, 300));
      
      const feedback = JSON.parse(cleanedResponse);
      console.log('✅ JSON parsed successfully!');
      
      // Validate required fields and provide defaults
      return {
        success: true,
        feedback: {
          overallScore: feedback.overallScore || 7,
          strengths: Array.isArray(feedback.strengths) ? feedback.strengths : ['Provided a complete response'],
          improvements: Array.isArray(feedback.improvements) ? feedback.improvements : ['Continue practicing to build confidence'],
          actionableTips: Array.isArray(feedback.actionableTips) ? feedback.actionableTips : ['Practice your response structure'],
          exampleResponse: feedback.exampleResponse || 'Consider using the STAR method for better structure',
          coachMessage: feedback.coachMessage || 'Great effort! Keep practicing to improve your interview skills.',
          rawResponse: responseText
        }
      };
    } catch (parseError) {
      console.log('❌ JSON parsing failed:', parseError.message);
      console.log('❌ Attempting intelligent fallback parsing...');
      
      // Try to extract useful information from the raw text
      const intelligentFeedback = extractFeedbackFromText(responseText, question, answer, category);
      
      return {
        success: true,
        feedback: intelligentFeedback,
        note: `Intelligent parsing used due to JSON parse error: ${parseError.message}`
      };
    }

  } catch (error) {
    console.error('Gemini AI Error:', error);
    
    // Generate intelligent mock feedback based on the answer
    const mockFeedback = generateMockFeedback(question, answer, category);
    
    // Return success: true with mock feedback so the app works
    return {
      success: true,
      feedback: mockFeedback,
      note: `Using intelligent mock feedback (Gemini API error: ${error.message})`
    };
  }
}

/**
 * Analyze multiple responses for session summary
 * @param {Array} responses - Array of {question, answer, category}
 * @returns {Object} Session summary and overall feedback
 */
async function analyzeSession(responses) {
  try {
    const sessionSummary = responses.map((r, index) => 
      `Q${index + 1} (${r.category}): ${r.question}\nAnswer: ${r.answer}\n`
    ).join('\n');

    const prompt = `${CAREER_COACH_PROMPT}

This candidate just completed an interview practice session with ${responses.length} questions. Please analyze their overall performance:

${sessionSummary}

IMPORTANT: Return only valid JSON. Do not include explanations outside JSON.

Provide overall session feedback in this JSON format:
{
  "overallSessionScore": 8,
  "sessionStrengths": ["Overall strength 1", "Overall strength 2"],
  "sessionImprovements": ["Key area 1", "Key area 2"],
  "nextSteps": ["Action item 1", "Action item 2"],
  "motivationalMessage": "Encouraging wrap-up message from Sarah"
}`;

    console.log('  Using Gemini for session analysis...');
    const responseText = await callGemini(prompt);
    console.log('✅ Gemini session analysis complete');
const sessionFeedback = JSON.parse(responseText);

    return {
      success: true,
      sessionFeedback: {
        overallSessionScore: sessionFeedback.overallSessionScore || 7,
        sessionStrengths: sessionFeedback.sessionStrengths || [],
        sessionImprovements: sessionFeedback.sessionImprovements || [],
        nextSteps: sessionFeedback.nextSteps || [],
        motivationalMessage: sessionFeedback.motivationalMessage || 'Great practice session!',
        rawResponse: responseText
      }
    };

  } catch (error) {
    console.error('Session Analysis Error:', error);
    return {
      success: false,
      error: error.message,
      sessionFeedback: {
        overallSessionScore: 7,
        sessionStrengths: ['Completed the practice session'],
        sessionImprovements: ['Continue practicing regularly'],
        nextSteps: ['Schedule another practice session'],
        motivationalMessage: 'Great job completing your practice session!',
        rawResponse: 'Fallback session summary'
      }
    };
  }
}

// Extract feedback from raw text when JSON parsing fails
function extractFeedbackFromText(responseText, question, answer, category) {
  console.log('🔍 Extracting feedback from raw text...');
  
  // Try to extract score
  const scoreMatch = responseText.match(/score[:\s]*(\d+)/i);
  const overallScore = scoreMatch ? parseInt(scoreMatch[1]) : 7;
  
  // Try to extract strengths
  const strengthsSection = responseText.match(/strengths[:\s]*([^]*?)(?=areas|improvements|tips|example|coach|$)/i);
  const strengths = strengthsSection ? 
    extractListFromText(strengthsSection[1]) : 
    ['Provided a thoughtful response'];
  
  // Try to extract improvements
  const improvementsSection = responseText.match(/(?:areas|improvements)[:\s]*([^]*?)(?=tips|example|coach|$)/i);
  const improvements = improvementsSection ? 
    extractListFromText(improvementsSection[1]) : 
    ['Consider adding more specific details'];
  
  // Try to extract tips
  const tipsSection = responseText.match(/tips[:\s]*([^]*?)(?=example|coach|$)/i);
  const actionableTips = tipsSection ? 
    extractListFromText(tipsSection[1]) : 
    ['Practice using the STAR method for better structure'];
  
  // Try to extract coach message
  const coachSection = responseText.match(/coach[^:]*[:\s]*([^]*?)$/i);
  const coachMessage = coachSection ? 
    coachSection[1].trim().replace(/"/g, '').substring(0, 200) : 
    'Great effort! Keep practicing to improve your interview skills.';
  
  return {
    overallScore,
    strengths,
    improvements,
    actionableTips,
    exampleResponse: 'Try structuring your response using the STAR method (Situation, Task, Action, Result) for better clarity.',
    coachMessage,
    rawResponse: responseText,
    note: 'Extracted from raw text due to JSON parsing issues'
  };
}

// Extract list items from text
function extractListFromText(text) {
  const items = [];
  
  // Try bullet points or numbered lists
  const bulletMatches = text.match(/[•\-\*\d+\.]\s*([^•\-\*\n]+)/g);
  if (bulletMatches) {
    bulletMatches.forEach(match => {
      const cleaned = match.replace(/^[•\-\*\d+\.]\s*/, '').trim();
      if (cleaned.length > 10) items.push(cleaned);
    });
  }
  
  // If no bullet points, try to split by periods or newlines
  if (items.length === 0) {
    const sentences = text.split(/[.\n]/).filter(s => s.trim().length > 10);
    items.push(...sentences.slice(0, 3).map(s => s.trim()));
  }
  
  return items.length > 0 ? items : ['Provided relevant information'];
}
function generateMockFeedback(question, answer, category) {
  const answerLength = answer.length;
  const hasStructure = answer.toLowerCase().includes('situation') || 
                      answer.toLowerCase().includes('task') || 
                      answer.toLowerCase().includes('action') || 
                      answer.toLowerCase().includes('result');
  
  const hasSpecificExamples = answer.length > 100;
  const mentionsNumbers = /\d+/.test(answer);
  const mentionsTime = answer.toLowerCase().includes('week') || answer.toLowerCase().includes('month') || 
                      answer.toLowerCase().includes('day') || answer.toLowerCase().includes('hour');
  
  let score = 6; // Base score
  if (hasStructure) score += 1;
  if (hasSpecificExamples) score += 1;
  if (answerLength > 200) score += 1;
  if (mentionsNumbers) score += 0.5;
  if (mentionsTime) score += 0.5;
  
  const strengths = [];
  const improvements = [];
  const tips = [];
  
  if (hasStructure) {
    strengths.push("Excellent use of structured approach (STAR method)");
  } else {
    improvements.push("Structure your response using the STAR method");
    tips.push("Start with Situation, then Task, your Action, and the Result");
  }
  
  if (hasSpecificExamples) {
    strengths.push("Provided concrete details and context");
  } else {
    improvements.push("Add more specific examples and details");
    tips.push("Include specific examples to make your story more compelling");
  }
  
  if (mentionsNumbers) {
    strengths.push("Good use of quantifiable metrics");
  } else {
    improvements.push("Include specific numbers and metrics when possible");
    tips.push("Quantify your impact with numbers, percentages, or timeframes");
  }
  
  if (answerLength > 200) {
    strengths.push("Comprehensive response with good detail");
  } else {
    improvements.push("Expand your response with more detail");
    tips.push("Aim for 2-3 minutes of speaking time with rich details");
  }
  
  // Ensure we have at least some feedback
  if (strengths.length === 0) strengths.push("Clear communication and relevant response");
  if (improvements.length === 0) improvements.push("Continue practicing to build confidence");
  if (tips.length === 0) tips.push("Practice your response out loud to improve delivery");
  
  const coachMessages = [
    "Great work! Your response shows real experience. With some fine-tuning, you'll ace this type of question!",
    "I can see you have valuable experience to share. Focus on making your story even more compelling!",
    "Nice job! Behavioral questions are about showing your problem-solving process - you're on the right track.",
    "Good effort! Remember, employers want to see how you think under pressure and drive results.",
    "Well done! Keep practicing this storytelling approach - it's exactly what interviewers want to hear."
  ];
  
  return {
    overallScore: Math.min(Math.round(score), 10),
    strengths,
    improvements,
    actionableTips: tips,
    exampleResponse: category === 'Behavioral' ? 
      "Try this structure: 'When working at [company], we faced [specific challenge]. I was responsible for [your role]. I approached it by [specific actions]. This resulted in [measurable outcome].'" :
      "Provide a clear, structured answer with concrete examples and measurable outcomes.",
    coachMessage: coachMessages[Math.floor(Math.random() * coachMessages.length)],
    rawResponse: `Mock feedback generated (OpenAI quota exceeded) - Score: ${Math.round(score)}/10`
  };
}

// Generate follow-up questions based on user's answer
async function generateFollowUpQuestions(originalQuestion, userAnswer, category) {
  try {
    const prompt = `As an expert interviewer conducting a ${category} interview, analyze this response and generate 1-2 insightful follow-up questions that would naturally come from a real interviewer.

Original Question: "${originalQuestion}"

Candidate's Answer: "${userAnswer}"

Generate follow-up questions that:
- Probe deeper into specific aspects of their answer
- Ask for concrete examples if the answer was vague
- Challenge assumptions or explore decision-making process
- Explore impact, lessons learned, or alternative approaches
- Feel natural and conversational, not scripted

Respond in JSON format:
{
  "followUpQuestions": [
    {
      "question": "Follow-up question 1",
      "reasoning": "Why this follow-up is valuable"
    },
    {
      "question": "Follow-up question 2", 
      "reasoning": "Why this follow-up is valuable"
    }
  ]
}`;

    console.log('🔍 Generating follow-up questions with Gemini...');
    
    // Try with the current Gemini setup first
    try {
      const response = await callGemini(prompt);
      const cleanResponse = response.replace(/```json\s*/, '').replace(/```\s*$/, '');
      const parsed = JSON.parse(cleanResponse);
      
      return {
        success: true,
        followUpQuestions: parsed.followUpQuestions || []
      };
    } catch (geminiError) {
      console.warn('Gemini follow-up generation failed, using fallback:', geminiError.message);
      
      // Fallback to rule-based follow-up generation
      const fallbackQuestions = generateFallbackFollowUps(originalQuestion, userAnswer, category);
      
      return {
        success: true,
        followUpQuestions: fallbackQuestions
      };
    }
    
  } catch (error) {
    console.error('Follow-up generation error:', error);
    
    // Return minimal fallback
    return {
      success: false,
      followUpQuestions: [],
      error: 'Failed to generate follow-up questions'
    };
  }
}

// Fallback follow-up generation using rules
function generateFallbackFollowUps(originalQuestion, userAnswer, category) {
  const answerLower = userAnswer.toLowerCase();
  const followUps = [];
  
  // Check if answer needs more specifics
  if (answerLower.length < 150 || (!answerLower.includes('specific') && !answerLower.includes('example'))) {
    followUps.push({
      question: "Can you provide a specific example to illustrate what you just described?",
      reasoning: "The answer would benefit from concrete details"
    });
  }
  
  // Check for results/outcomes
  if (!answerLower.includes('result') && !answerLower.includes('outcome') && !answerLower.includes('impact')) {
    followUps.push({
      question: "What was the ultimate outcome or impact of your actions?",
      reasoning: "Missing information about results and impact"
    });
  }
  
  // Check for lessons learned
  if (!answerLower.includes('learn') && !answerLower.includes('different') && category === 'Behavioral') {
    followUps.push({
      question: "Looking back, what would you do differently if faced with a similar situation?",
      reasoning: "Exploring reflection and continuous improvement"
    });
  }
  
  // Check for team/collaboration mentions
  if (answerLower.includes('team') || answerLower.includes('colleague')) {
    followUps.push({
      question: "How did you handle any challenges or resistance from team members during this process?",
      reasoning: "Diving deeper into interpersonal skills"
    });
  }
  
  // Technical category specific
  if (category === 'Technical' && !answerLower.includes('trade-off') && !answerLower.includes('alternative')) {
    followUps.push({
      question: "What alternative approaches did you consider, and why did you choose this solution?",
      reasoning: "Exploring technical decision-making process"
    });
  }
  
  // Leadership category specific
  if (category === 'Leadership' && !answerLower.includes('motivate') && !answerLower.includes('inspire')) {
    followUps.push({
      question: "How did you ensure your team remained motivated throughout this experience?",
      reasoning: "Probing leadership and motivation skills"
    });
  }
  
  // Ensure we have 1-2 questions
  const selectedQuestions = followUps.slice(0, 2);
  
  // If no specific follow-ups generated, use generic ones
  if (selectedQuestions.length === 0) {
    selectedQuestions.push({
      question: "What was the most challenging aspect of this situation, and how did you overcome it?",
      reasoning: "Exploring problem-solving and resilience"
    });
  }
  
  return selectedQuestions;
}

// Generate personalized questions based on resume content
async function generatePersonalizedQuestions(resumeData, category) {
  try {
    // Create a more concise prompt to avoid response truncation
    const prompt = `Generate 5 ${category} interview questions for a candidate with these skills: ${resumeData.skills.slice(0, 8).join(', ')}.

Their experience includes: ${resumeData.projects.slice(0, 2).join('. ')}.

Return ONLY valid JSON:
{"questions":[{"question":"text","reasoning":"why relevant","difficulty":"Medium","category":"${category}"}]}`;

    console.log('🎯 Generating personalized questions with Gemini...');
    console.log('📝 Prompt length:', prompt.length);
    
    try {
      const response = await callGemini(prompt, 4096); // Use more tokens for JSON responses
      console.log('✅ Gemini response received');
      console.log('📝 Response length:', response.length);
      console.log('📝 First 300 chars:', response.substring(0, 300));
      console.log('📝 Last 300 chars:', response.substring(Math.max(0, response.length - 300)));
      
      // Clean the response more thoroughly
      let cleanResponse = response.trim();
      
      // Remove markdown code blocks
      cleanResponse = cleanResponse.replace(/```json\s*/g, '').replace(/```\s*$/g, '');
      
      // Try to find the JSON object boundaries
      const jsonStart = cleanResponse.indexOf('{');
      const jsonEnd = cleanResponse.lastIndexOf('}') + 1;
      
      if (jsonStart >= 0 && jsonEnd > jsonStart) {
        cleanResponse = cleanResponse.substring(jsonStart, jsonEnd);
        console.log('🔧 Extracted JSON:', cleanResponse.substring(0, 200) + '...');
      }
      
      const parsed = JSON.parse(cleanResponse);
      
      if (parsed.questions && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
        console.log('✅ Successfully parsed', parsed.questions.length, 'personalized questions');
        return {
          success: true,
          questions: parsed.questions
        };
      } else {
        throw new Error('No valid questions in response');
      }
      
    } catch (geminiError) {
      console.warn('❌ Gemini personalized questions failed, using fallback:', geminiError.message);
      console.warn('❌ Raw response that failed:', response?.substring(0, 500));
      
      // Fallback to template-based question generation
      const fallbackQuestions = generateFallbackPersonalizedQuestions(resumeData, category);
      
      return {
        success: true,
        questions: fallbackQuestions
      };
    }
    
  } catch (error) {
    console.error('Personalized question generation error:', error);
    
    return {
      success: false,
      questions: [],
      error: 'Failed to generate personalized questions'
    };
  }
}

// Fallback personalized question generation
function generateFallbackPersonalizedQuestions(resumeData, category) {
  const questions = [];
  const { skills, jobTitles, companies, projects } = resumeData;
  
  if (category === 'Technical') {
    // Technical questions based on skills
    if (skills.includes('JavaScript') || skills.includes('React')) {
      questions.push({
        question: `I see you have experience with ${skills.filter(s => ['JavaScript', 'React', 'Node.js'].includes(s)).join(' and ')}. Can you walk me through how you would optimize a React application for performance?`,
        reasoning: "Based on their JavaScript/React skills",
        difficulty: "Medium",
        category: "Technical"
      });
    }
    
    if (skills.includes('Python') || skills.includes('Django')) {
      questions.push({
        question: `Given your Python background, how would you design a scalable REST API for a high-traffic application?`,
        reasoning: "Based on their Python experience",
        difficulty: "Hard",
        category: "Technical"
      });
    }
    
    if (skills.some(s => ['AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes'].includes(s))) {
      questions.push({
        question: `I notice you have cloud experience with ${skills.filter(s => ['AWS', 'Azure', 'GCP'].includes(s))[0] || 'cloud platforms'}. How would you implement CI/CD for a microservices architecture?`,
        reasoning: "Based on their cloud/DevOps skills",
        difficulty: "Hard",
        category: "Technical"
      });
    }
  }
  
  if (category === 'Behavioral') {
    if (jobTitles.some(title => title.toLowerCase().includes('senior') || title.toLowerCase().includes('lead'))) {
      questions.push({
        question: `As someone who has held senior positions, tell me about a time when you had to make a difficult technical decision that affected the entire team.`,
        reasoning: "Based on their senior/leadership roles",
        difficulty: "Medium",
        category: "Behavioral"
      });
    }
    
    if (companies.length > 1) {
      questions.push({
        question: `You've worked at multiple companies including ${companies.slice(0, 2).join(' and ')}. How do you adapt your working style when transitioning between different company cultures?`,
        reasoning: "Based on their diverse work experience",
        difficulty: "Medium",
        category: "Behavioral"
      });
    }
    
    if (projects.length > 0) {
      questions.push({
        question: `I see you've worked on several projects. Tell me about the most challenging project you've delivered and how you overcame the obstacles.`,
        reasoning: "Based on their project experience",
        difficulty: "Medium",
        category: "Behavioral"
      });
    }
  }
  
  if (category === 'Leadership') {
    if (jobTitles.some(title => title.toLowerCase().includes('manager') || title.toLowerCase().includes('director'))) {
      questions.push({
        question: `Given your management experience, describe a situation where you had to lead a team through a major change or transformation.`,
        reasoning: "Based on their management background",
        difficulty: "Hard",
        category: "Leadership"
      });
    }
    
    questions.push({
      question: `Based on your experience at ${companies[0] || 'your previous companies'}, how do you approach building and maintaining high-performing teams?`,
      reasoning: "Based on their work history",
      difficulty: "Medium",
      category: "Leadership"
    });
  }
  
  // Add generic questions if not enough specific ones
  while (questions.length < 5) {
    const genericQuestions = [
      {
        question: `How do you stay updated with the latest trends and technologies in your field?`,
        reasoning: "General professional development",
        difficulty: "Easy",
        category: category
      },
      {
        question: `Describe a time when you had to learn a new technology or skill quickly for a project.`,
        reasoning: "Learning agility",
        difficulty: "Medium",
        category: category
      }
    ];
    
    questions.push(genericQuestions[questions.length % genericQuestions.length]);
  }
  
  return questions.slice(0, 7); // Return 5-7 questions
}

module.exports = {
  analyzeResponse,
  analyzeSession,
  generateFollowUpQuestions,
  generatePersonalizedQuestions
};
