const https = require('https');

const API_KEY = process.env.GEMINI_API_KEY || 'AIzaSyBFhYr7-v8uKyfsWuxrq7iHmAmbOuNTP_U';

async function listModels() {
  return new Promise((resolve, reject) => {
    const url = `https://generativelanguage.googleapis.com/v1/models?key=${API_KEY}`;
    
    console.log('Calling ListModels API...');
    console.log('URL:', url.replace(API_KEY, 'API_KEY_HIDDEN'));
    
    https.get(url, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        console.log('Status:', res.statusCode, res.statusMessage);
        
        try {
          const result = JSON.parse(data);
          
          if (res.statusCode === 200) {
            console.log('\n✅ SUCCESS! Available models:');
            console.log('================================');
            
            if (result.models && result.models.length > 0) {
              result.models.forEach((model, index) => {
                console.log(`${index + 1}. Name: ${model.name}`);
                console.log(`   Display Name: ${model.displayName || 'N/A'}`);
                console.log(`   Supported Methods: ${model.supportedGenerationMethods?.join(', ') || 'N/A'}`);
                console.log('   ---');
              });
              
              // Find the first model that supports generateContent
              const workingModel = result.models.find(m => 
                m.supportedGenerationMethods?.includes('generateContent')
              );
              
              if (workingModel) {
                console.log(`\n🎯 RECOMMENDED MODEL: ${workingModel.name}`);
                console.log(`   Use this in your code: "${workingModel.name.replace('models/', '')}"`);
              }
            } else {
              console.log('No models found in response');
            }
          } else {
            console.log('❌ FAILED to list models');
            console.log('Error Response:', JSON.stringify(result, null, 2));
          }
          
          resolve(result);
        } catch (error) {
          console.log('❌ Failed to parse response:', error.message);
          console.log('Raw response:', data);
          reject(error);
        }
      });
    }).on('error', (error) => {
      console.log('❌ Network error:', error.message);
      reject(error);
    });
  });
}

listModels().catch(console.error);