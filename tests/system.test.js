// System test for Project Samarth

const axios = require('axios');

// Test questions
const testQuestions = [
  "Compare the average annual rainfall in Maharashtra and Karnataka for the last 5 years.",
  "Identify the district in Maharashtra with the highest production of Rice in the most recent year available.",
  "Analyze the production trend of Wheat in Maharashtra over the last decade.",
  "Provide data-backed arguments to support promoting drought-resistant crops in Maharashtra."
];

async function runTests() {
  console.log('Starting Project Samarth System Tests...\n');
  
  try {
    // Test health endpoint
    console.log('1. Testing health endpoint...');
    const healthResponse = await axios.get('http://localhost:3000/api/health');
    console.log('   Health check:', healthResponse.data);
    
    if (healthResponse.data.status === 'OK') {
      console.log('   ✓ Health endpoint is working\n');
    } else {
      console.log('   ✗ Health endpoint failed\n');
      return;
    }
    
    // Test each question
    for (let i = 0; i < testQuestions.length; i++) {
      console.log(`${i + 2}. Testing question: "${testQuestions[i]}"`);
      
      try {
        const response = await axios.post('http://localhost:3000/api/qa/ask', {
          question: testQuestions[i]
        });
        
        if (response.data.success) {
          console.log('   ✓ Question processed successfully');
          console.log('   Interpretation:', response.data.interpretation.intent);
          console.log('   Answer preview:', response.data.answer.text.substring(0, 100) + '...');
          console.log('   Sources:', response.data.answer.sources.length);
          console.log('   Confidence:', (response.data.answer.confidence * 100).toFixed(1) + '%');
        } else {
          console.log('   ✗ Question processing failed:', response.data.error);
        }
      } catch (error) {
        console.log('   ✗ Request failed:', error.message);
      }
      
      console.log('');
    }
    
    console.log('System tests completed.');
  } catch (error) {
    console.error('System tests failed:', error.message);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests();
}

module.exports = { runTests };