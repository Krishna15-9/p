# Running and Testing Project Samarth

## Prerequisites

- Node.js (version 14 or higher)
- npm (comes with Node.js)

## Installation

1. Clone or download the repository
2. Navigate to the project directory:
   ```
   cd project-samarth
   ```
3. Install dependencies:
   ```
   npm install
   ```

## Configuration

1. Copy the example environment file:
   ```
   cp .env.example .env
   ```
2. Edit the `.env` file to add your API keys (for a prototype, you can use placeholder values)

## Running the Application

### Development Mode
To run the application in development mode with auto-reload:
```
npm run dev
```

### Production Mode
To run the application in production mode:
```
npm start
```

The application will start on `http://localhost:3000` by default.

## Testing the System

### Automated Tests
Run the automated test suite:
```
npm test
```

### Manual Testing
1. Open your web browser and navigate to `http://localhost:3000`
2. Use the interface to ask questions about Indian agriculture and climate
3. Try the sample questions provided in the interface

### Sample Questions to Test
- "Compare the average annual rainfall in Maharashtra and Karnataka for the last 5 years."
- "Identify the district in Maharashtra with the highest production of Rice in the most recent year available."
- "Analyze the production trend of Wheat in Maharashtra over the last decade."
- "Provide data-backed arguments to support promoting drought-resistant crops in Maharashtra."

## API Endpoints

### Health Check
- **Endpoint**: `GET /api/health`
- **Purpose**: Check if the server is running
- **Response**: 
  ```json
  {
    "status": "OK",
    "message": "Server is running"
  }
  ```

### Question Answering
- **Endpoint**: `POST /api/qa/ask`
- **Purpose**: Submit a question for processing
- **Request Body**:
  ```json
  {
    "question": "Your question here"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "question": "Your question here",
    "interpretation": { /* NLP processing results */ },
    "data": { /* Fetched data */ },
    "analysis": { /* Analysis results */ },
    "citations": { /* Source citations */ },
    "answer": { /* Generated response */ }
  }
  ```

## Project Structure

```
project-samarth/
├── index.js              # Main application entry point
├── package.json          # Project dependencies and scripts
├── .env.example          # Example environment configuration
├── .gitignore            # Git ignore file
├── README.md             # Project overview
├── public/               # Frontend files
│   ├── index.html        # Main HTML file
│   ├── styles.css        # CSS styles
│   └── app.js            # Frontend JavaScript
├── routes/               # API route handlers
│   └── qaRoute.js        # Question answering routes
├── services/             # Business logic services
│   ├── dataFetcher.js    # Data fetching utilities
│   ├── agricultureData.js # Agriculture data service
│   ├── climateData.js    # Climate data service
│   ├── dataNormalizer.js # Data normalization service
│   ├── nlpProcessor.js   # Natural language processing
│   ├── dataAnalyzer.js   # Data analysis engine
│   └── citationManager.js # Source citation manager
├── data/                 # Data storage (if needed)
├── docs/                 # Documentation files
├── tests/                # Test files
└── utils/                # Utility functions
```

## Troubleshooting

### Common Issues

1. **Port already in use**
   - Change the PORT in your `.env` file
   - Or stop the process using the port:
     ```
     lsof -i :3000
     kill -9 <PID>
     ```

2. **Module not found errors**
   - Run `npm install` to ensure all dependencies are installed

3. **API key errors**
   - Ensure your `.env` file is properly configured with valid API keys

### Logging
The application outputs logs to the console. In production, you may want to implement proper logging to files.

## Extending the System

### Adding New Data Sources
1. Create a new service in the `services/` directory
2. Implement data fetching methods
3. Add citation tracking
4. Update the QA route to use the new service

### Enhancing NLP Capabilities
1. Modify `services/nlpProcessor.js` to recognize new question patterns
2. Add new entity types to extract
3. Improve intent classification accuracy

### Improving Analysis
1. Enhance `services/dataAnalyzer.js` with more sophisticated algorithms
2. Add new types of analysis
3. Implement machine learning models for better insights