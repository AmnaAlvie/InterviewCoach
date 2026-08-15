const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function testModels() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  
  const modelsToTest = [
    "gemini-1.5-flash",
    "gemini-1.5-flash-latest", 
    "gemini-pro",
    "gemini-1.5-pro",
    "gemini-1.5-pro-latest",
    "models/gemini-1.5-flash",
    "models/gemini-pro"
  ];
  
  console.log('Testing different Gemini model names...');
  console.log('=====================================');
  
  for (const modelName of modelsToTest) {
    try {
      console.log(`\nTesting: ${modelName}`);
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent("Hello, this is a test.");
      const response = await result.response;
      const text = response.text();
      console.log(`✅ SUCCESS: ${modelName} - Response: ${text.substring(0, 50)}...`);
      break; // Stop at first working model
    } catch (error) {
      console.log(`❌ FAILED: ${modelName} - ${error.message}`);
    }
  }
}

testModels();