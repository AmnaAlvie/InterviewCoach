const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function testWithDirectFetch() {
  const apiKey = process.env.GEMINI_API_KEY;
  
  // Let's try a direct fetch approach to see what's available
  const modelsToTest = [
    'gemini-1.5-flash',
    'gemini-1.5-pro', 
    'gemini-pro',
    'gemini-1.0-pro'
  ];
  
  console.log('Testing with direct API calls...');
  console.log('=================================');
  
  for (const model of modelsToTest) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${apiKey}`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: "Hello, this is a test."
            }]
          }]
        })
      });
      
      console.log(`\nTesting ${model}:`);
      console.log(`Status: ${response.status} ${response.statusText}`);
      
      if (response.ok) {
        const data = await response.json();
        console.log(`✅ SUCCESS: ${model} works!`);
        console.log(`Response: ${JSON.stringify(data, null, 2)}`);
        return model; // Return the working model
      } else {
        const errorText = await response.text();
        console.log(`❌ FAILED: ${model}`);
        console.log(`Error: ${errorText}`);
      }
      
    } catch (error) {
      console.log(`❌ ERROR with ${model}: ${error.message}`);
    }
  }
  
  return null;
}

testWithDirectFetch();