// Test runner for Project Samarth

const { runTests } = require('./tests/system.test.js');

// Run the tests
runTests().catch(error => {
  console.error('Test execution failed:', error);
  process.exit(1);
});