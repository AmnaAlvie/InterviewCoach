const { analyzeResponse } = require('./src/services/aiService');

async function testDetailedFeedback() {
  try {
    console.log('Testing enhanced AI feedback...');
    console.log('================================');
    
    const question = "Tell me about a time when you faced a challenging problem at work and how you solved it.";
    const answer = "I had to fix a bug in our application. It was taking a long time to load. I looked at the code and found the issue. I fixed it and it worked better.";
    const category = "Behavioral";
    
    console.log('📝 Question:', question);
    console.log('📝 Answer:', answer);
    console.log('📝 Category:', category);
    console.log('\n🔄 Analyzing response...\n');
    
    const result = await analyzeResponse(question, answer, category);
    
    if (result.success) {
      const feedback = result.feedback;
      console.log('✅ SUCCESS! Detailed feedback received:');
      console.log('==========================================');
      console.log('📊 Overall Score:', feedback.overallScore);
      console.log('\n💪 Strengths:');
      feedback.strengths.forEach((strength, i) => {
        console.log(`   ${i + 1}. ${strength}`);
      });
      console.log('\n🎯 Areas for Improvement:');
      feedback.improvements.forEach((improvement, i) => {
        console.log(`   ${i + 1}. ${improvement}`);
      });
      console.log('\n💡 Actionable Tips:');
      feedback.actionableTips.forEach((tip, i) => {
        console.log(`   ${i + 1}. ${tip}`);
      });
      console.log('\n📝 Example Response:');
      console.log(`   ${feedback.exampleResponse}`);
      console.log('\n👨‍🏫 Coach Message:');
      console.log(`   ${feedback.coachMessage}`);
      
      // Check if feedback is detailed enough
      const totalFeedbackLength = 
        feedback.strengths.join(' ').length + 
        feedback.improvements.join(' ').length + 
        feedback.actionableTips.join(' ').length + 
        feedback.exampleResponse.length + 
        feedback.coachMessage.length;
      
      console.log('\n📈 Feedback Quality Check:');
      console.log(`   Total feedback length: ${totalFeedbackLength} characters`);
      console.log(`   Detailed enough: ${totalFeedbackLength > 500 ? '✅ YES' : '❌ NO (too generic)'}`);
      
    } else {
      console.log('❌ FAILED:', result.error || 'Unknown error');
    }
    
  } catch (error) {
    console.log('❌ ERROR:', error.message);
  }
}

testDetailedFeedback();