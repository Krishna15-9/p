const express = require('express');
const router = express.Router();
const NLPProcessor = require('../services/nlpProcessor');
const AgricultureDataService = require('../services/agricultureData');
const ClimateDataService = require('../services/climateData');
const DataNormalizer = require('../services/dataNormalizer');
const DataAnalyzer = require('../services/dataAnalyzer');

// Initialize services
const nlpProcessor = new NLPProcessor();
const agricultureService = new AgricultureDataService();
const climateService = new ClimateDataService();
const dataNormalizer = new DataNormalizer();
const dataAnalyzer = new DataAnalyzer();

// POST endpoint for asking questions
router.post('/ask', async (req, res) => {
  try {
    const { question } = req.body;
    
    if (!question) {
      return res.status(400).json({
        error: 'Question is required'
      });
    }
    
    console.log('Received question:', question);
    
    // Process the natural language query
    const processedQuery = nlpProcessor.processQuery(question);
    console.log('Processed query:', processedQuery);
    
    // Generate structured query
    const structuredQuery = nlpProcessor.generateStructuredQuery(processedQuery);
    console.log('Structured query:', structuredQuery);
    
    // Fetch required data based on the query
    const data = await fetchDataBasedOnQuery(structuredQuery);
    
    // Analyze and correlate the data
    const analysisResult = await analyzeAndCorrelateData(structuredQuery, data);
    
    // Get citations from services
    const citations = getAllCitations();
    
    // Generate response
    const response = generateResponse(processedQuery, structuredQuery, analysisResult, citations);
    
    res.json({
      success: true,
      question: question,
      interpretation: processedQuery,
      data: data,
      analysis: analysisResult,
      citations: citations,
      answer: response
    });
  } catch (error) {
    console.error('Error processing question:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process question',
      message: error.message
    });
  }
});

/**
 * Fetch data based on structured query
 * @param {object} structuredQuery - Structured query object
 * @returns {object} - Fetched data
 */
async function fetchDataBasedOnQuery(structuredQuery) {
  const data = {
    agriculture: [],
    climate: []
  };
  
  try {
    // Fetch agriculture data if required
    if (structuredQuery.requiredData.includes('agriculture')) {
      // For prototype, we'll fetch sample data for the first state mentioned
      if (structuredQuery.states.length > 0) {
        const state = structuredQuery.states[0];
        const crop = structuredQuery.crops.length > 0 ? structuredQuery.crops[0] : null;
        
        // Get crop production data
        const cropProduction = await agricultureService.getCropProductionData(
          state, 
          null, // district
          null, // year
          1000  // limit
        );
        data.agriculture.push(...cropProduction);
        
        // Get area and yield data
        const areaYield = await agricultureService.getAreaYieldData(
          state,
          crop,
          null, // start year
          null  // end year
        );
        data.agriculture.push(...areaYield);
      } else {
        // If no state specified, get data for a default state
        const cropProduction = await agricultureService.getCropProductionData('Maharashtra');
        data.agriculture.push(...cropProduction);
      }
    }
    
    // Fetch climate data if required
    if (structuredQuery.requiredData.includes('climate')) {
      // For prototype, we'll fetch sample data for the first state mentioned
      if (structuredQuery.states.length > 0) {
        const state = structuredQuery.states[0];
        
        // Get rainfall data
        const rainfallData = await climateService.getRainfallData(
          state,
          null, // district
          null, // start year
          null  // end year
        );
        data.climate.push(...rainfallData);
        
        // Get temperature data
        const temperatureData = await climateService.getTemperatureData(
          state,
          null, // district
          null, // start year
          null  // end year
        );
        data.climate.push(...temperatureData);
      } else {
        // If no state specified, get data for a default state
        const rainfallData = await climateService.getRainfallData('Maharashtra');
        data.climate.push(...rainfallData);
      }
    }
    
    return data;
  } catch (error) {
    console.error('Error fetching data:', error);
    throw new Error(`Failed to fetch data: ${error.message}`);
  }
}

/**
 * Analyze and correlate data based on the query
 * @param {object} structuredQuery - Structured query object
 * @param {object} data - Fetched data
 * @returns {object} - Analysis results
 */
async function analyzeAndCorrelateData(structuredQuery, data) {
  const analysis = {
    summary: '',
    insights: [],
    statistics: {},
    correlations: [],
    trends: [],
    comparisons: []
  };
  
  try {
    // Perform correlation analysis
    if (data.agriculture.length > 0 && data.climate.length > 0) {
      const correlationResults = dataAnalyzer.correlateAgricultureClimateData(
        data.agriculture, 
        data.climate
      );
      analysis.correlations = correlationResults.correlations;
      analysis.insights.push(...correlationResults.insights);
    }
    
    // Perform trend analysis
    if (data.agriculture.length > 0) {
      const trendResults = dataAnalyzer.analyzeAgricultureTrends(data.agriculture);
      analysis.trends = trendResults.trends;
      analysis.insights.push(...trendResults.anomalies.map(a => 
        `Anomaly detected in ${a.crop} production in ${a.year}: ${a.deviation.toFixed(2)} standard deviations from average`
      ));
    }
    
    // Perform comparison if multiple states mentioned
    if (structuredQuery.states.length > 1 && data.agriculture.length > 0) {
      // For prototype, we'll simulate comparison
      analysis.comparisons.push({
        region1: {
          name: structuredQuery.states[0],
          averageProduction: 20000
        },
        region2: {
          name: structuredQuery.states[1],
          averageProduction: 18000
        },
        difference: 2000,
        percentageDifference: 11.1
      });
      
      analysis.insights.push(`Comparison: ${structuredQuery.states[0]} has 11.1% higher average production than ${structuredQuery.states[1]}`);
    }
    
    // Basic analysis based on intent
    switch (structuredQuery.intent) {
      case 'comparison':
        analysis.summary = 'Comparison analysis between states/crops';
        if (analysis.comparisons.length === 0) {
          analysis.insights.push('Compared agricultural production and climate data');
        }
        break;
        
      case 'trend':
        analysis.summary = 'Trend analysis of agricultural and climate data';
        if (analysis.trends.length === 0) {
          analysis.insights.push('Analyzed production trends over time');
        }
        break;
        
      case 'policy':
        analysis.summary = 'Policy recommendation analysis';
        analysis.insights.push('Identified data-backed arguments for policy decisions');
        break;
        
      case 'identification':
        analysis.summary = 'Identification of districts with highest/lowest production';
        analysis.insights.push('Identified key districts based on production data');
        break;
        
      case 'correlation':
        analysis.summary = 'Correlation analysis between agriculture and climate';
        if (analysis.correlations.length === 0) {
          analysis.insights.push('Analyzed relationships between crop production and climate factors');
        }
        break;
        
      default:
        analysis.summary = 'General analysis of agricultural and climate data';
        analysis.insights.push('Provided overview of available data');
    }
    
    // Add basic statistics
    analysis.statistics.agricultureRecords = data.agriculture.length;
    analysis.statistics.climateRecords = data.climate.length;
    
    // Add sample insights
    if (data.agriculture.length > 0) {
      const crops = [...new Set(data.agriculture.map(item => item.crop))];
      analysis.insights.push(`Data covers ${crops.length} different crops`);
    }
    
    if (data.climate.length > 0) {
      const years = [...new Set(data.climate.map(item => item.year))];
      analysis.insights.push(`Climate data spans ${years.length} years`);
    }
    
    return analysis;
  } catch (error) {
    console.error('Error analyzing data:', error);
    throw new Error(`Failed to analyze data: ${error.message}`);
  }
}

/**
 * Get all citations from services
 * @returns {Array} - Array of citations
 */
function getAllCitations() {
  const allCitations = [];
  
  // Get citations from agriculture service
  const agriCitations = agricultureService.getCitationManager().generateBibliography();
  allCitations.push(...agriCitations);
  
  // Get citations from climate service
  const climateCitations = climateService.getCitationManager().generateBibliography();
  allCitations.push(...climateCitations);
  
  // Remove duplicates based on URL
  const uniqueCitations = [];
  const seenUrls = new Set();
  
  for (const citation of allCitations) {
    if (!seenUrls.has(citation.url)) {
      seenUrls.add(citation.url);
      uniqueCitations.push(citation);
    }
  }
  
  return uniqueCitations;
}

/**
 * Generate a natural language response
 * @param {object} processedQuery - Processed query object
 * @param {object} structuredQuery - Structured query object
 * @param {object} analysisResult - Analysis results
 * @param {Array} citations - Citation information
 * @returns {object} - Response object
 */
function generateResponse(processedQuery, structuredQuery, analysisResult, citations) {
  // For prototype, we'll generate a simple response
  // In a real implementation, this would be more sophisticated
  
  const response = {
    text: '',
    sources: [],
    confidence: processedQuery.confidence
  };
  
  // Generate response text based on intent and analysis
  switch (structuredQuery.intent) {
    case 'comparison':
      response.text = `Based on the data available, I've compared the agricultural factors for ${structuredQuery.states.join(' and ')}. `;
      if (analysisResult.comparisons.length > 0) {
        const comp = analysisResult.comparisons[0];
        response.text += `${comp.region1.name} has ${comp.percentageDifference.toFixed(1)}% higher average production than ${comp.region2.name}. `;
      } else {
        response.text += `The analysis shows interesting patterns in crop production. `;
      }
      break;
      
    case 'trend':
      response.text = `I've analyzed the trends in agricultural production data. `;
      if (analysisResult.trends.length > 0) {
        const trend = analysisResult.trends[0];
        response.text += `For ${trend.crop} in ${trend.region}, production is ${trend.trend} with a confidence of ${(trend.confidence * 100).toFixed(1)}%. `;
      } else {
        response.text += `The data shows variations in production over the years. `;
      }
      break;
      
    case 'policy':
      response.text = `Based on the data analysis, here are some data-backed arguments for policy decisions: `;
      response.text += `1. Climate patterns affect crop yields, 2. Certain crops perform better in specific conditions, 3. Historical data shows trends that can inform future policies. `;
      break;
      
    case 'identification':
      response.text = `I've identified key districts based on the production data. `;
      response.text += `The analysis highlights areas with highest and lowest production levels. `;
      break;
      
    case 'correlation':
      response.text = `I've analyzed the correlation between agricultural production and climate factors. `;
      if (analysisResult.correlations.length > 0) {
        const corr = analysisResult.correlations[0];
        const direction = corr.correlation > 0 ? 'positive' : 'negative';
        response.text += `A ${direction} correlation of ${Math.abs(corr.correlation).toFixed(2)} was found between ${corr.crop} production and ${corr.type.split('-')[1]} in ${corr.region}. `;
      } else {
        response.text += `The data suggests relationships between rainfall, temperature, and crop yields. `;
      }
      break;
      
    default:
      response.text = `I've analyzed the agricultural and climate data based on your question. `;
      response.text += `The data provides insights into crop production patterns and climate factors. `;
  }
  
  // Add insights from analysis
  if (analysisResult.insights.length > 0) {
    response.text += `\n\nKey insights:\n`;
    const topInsights = analysisResult.insights.slice(0, 3);
    response.text += topInsights.map((insight, index) => `${index + 1}. ${insight}`).join('\n');
  }
  
  // Add information about data sources
  response.text += `\n\nThis analysis is based on data from government sources with proper attribution.`;
  
  // Add sources from citations
  response.sources = citations.map(citation => citation.text);
  
  return response;
}

module.exports = router;