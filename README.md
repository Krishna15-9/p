# Project Samarth: Intelligent Q&A System for Indian Agricultural and Climate Data

## Overview
Project Samarth is an intelligent question-answering system that sources information directly from the live data.gov.in portal of the Indian Government to answer complex, natural language questions about the nation's agricultural economy and its relationship with climate patterns.

## Features
- Natural language processing for interpreting user questions
- Integration with agricultural and meteorological data sources
- Cross-domain data correlation and analysis
- Source citation for all answers
- Web-based interface for asking questions and receiving answers

## System Architecture
The system consists of several key components:
1. **Data Fetching Layer**: Retrieves data from government APIs and datasets
2. **Natural Language Processing Module**: Interprets user questions
3. **Data Analysis Engine**: Correlates and analyzes data from multiple sources
4. **Web Interface**: Provides a user-friendly Q&A interface
5. **Source Citation Module**: Tracks and reports data sources

## Installation
1. Clone the repository
2. Run `npm install` to install dependencies
3. Create a `.env` file with your API keys
4. Run `npm start` to start the server

## Usage
Access the web interface at `http://localhost:3000` to ask questions about Indian agriculture and climate data.

## Sample Questions
- Compare the average annual rainfall in State_X and State_Y for the last N available years.
- Identify the district in State_X with the highest production of Crop_Z in the most recent year available.
- Analyze the production trend of Crop_Type_C in Geographic_Region_Y over the last decade.
- Provide data-backed arguments for promoting drought-resistant crops in a specific region.

## Technologies Used
- Node.js
- Express.js
- Natural NLP library
- Axios for API requests
- HTML/CSS/JavaScript for frontend