const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Import routes
const qaRoute = require('./routes/qaRoute');

// Routes
app.get('/', (req, res) => {
  res.send('Project Samarth - Intelligent Q&A System for Indian Agricultural and Climate Data');
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Use QA route
app.use('/api/qa', qaRoute);

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});