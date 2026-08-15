const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function testBasicModels() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  
  // Try the most basic models that should be available
  const basicModels = [
    "gemini-pro",
    "text-bison-001",
    "chat-bison-001"
  ];
  
  console.log('Testing basic Gemini models...');
  console.log('==============================');
  
  for (const modelName of basicModels) {
    try {
      console.log(`\nTesting: ${modelName}`);
      
      // Try with minimal configuration
      const model = genAI.getGenerativeModel({ 
        model: modelName
      });
      
      const result = await model.generateContent("Say hello");
      const response = await result.response;
      const text = response.text();
      
      console.log(`✅ SUCCESS: ${modelName}`);
      console.log(`📝 Response: ${text}`);
      
      // Update the aiService.js with working model
      return modelName;
      
    } catch (error) {
      console.log(`❌ FAILED: ${modelName} - ${error.message}`);
    }
  }
  
  console.log('\n❌ No working models found. This might be an API key permission issue.');
  console.log('💡 Suggestions:');
  console.log('1. Check if your API key has Gemini API access enabled');
  console.log('2. Verify your Google Cloud project has the Generative AI API enabled');
  console.log('3. Check if there are any billing or quota restrictions');
  
  return null;
}

testBasicModels();