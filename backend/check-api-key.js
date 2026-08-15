require('dotenv').config();

console.log('Checking Gemini API Key configuration...');
console.log('=====================================');

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.log('❌ GEMINI_API_KEY is not set in environment variables');
} else {
  console.log('✅ GEMINI_API_KEY is loaded');
  console.log('📝 Key length:', apiKey.length);
  console.log('📝 Key starts with:', apiKey.substring(0, 10) + '...');
  console.log('📝 Key ends with:', '...' + apiKey.substring(apiKey.length - 10));
}

// Let's also check the .env file
const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  console.log('\n📁 .env file exists');
  const envContent = fs.readFileSync(envPath, 'utf8');
  const lines = envContent.split('\n');
  const geminiLine = lines.find(line => line.startsWith('GEMINI_API_KEY'));
  if (geminiLine) {
    console.log('📝 .env contains GEMINI_API_KEY line');
  } else {
    console.log('❌ .env does not contain GEMINI_API_KEY');
  }
} else {
  console.log('❌ .env file not found');
}