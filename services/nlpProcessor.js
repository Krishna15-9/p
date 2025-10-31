const natural = require('natural');

class NLPProcessor {
  constructor() {
    // Initialize natural language processing components
    this.tokenizer = new natural.WordTokenizer();
    this.stopwords = new Set([
      'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'a', 'an', 'is', 'are', 'was', 'were',
      'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must',
      'can', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them'
    ]);
    
    // Define question patterns and keywords
    this.questionPatterns = {
      comparison: ['compare', 'comparison', 'versus', 'vs', 'difference', 'than', 'higher', 'lower', 'more', 'less'],
      trend: ['trend', 'analyze', 'analysis', 'pattern', 'over time', 'progress', 'decline', 'increase', 'decrease'],
      policy: ['policy', 'scheme', 'recommend', 'argument', 'support', 'promote', 'encourage', 'discourage'],
      identification: ['identify', 'find', 'which', 'where', 'district', 'state', 'highest', 'lowest', 'most', 'least'],
      correlation: ['correlate', 'relationship', 'relation', 'impact', 'affect', 'influence', 'connected', 'linked']
    };
    
    // Define entity types we're interested in
    this.entityTypes = {
      states: [
        "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
        "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
        "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana",
        "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
      ],
      crops: [
        "Rice", "Wheat", "Maize", "Sugarcane", "Cotton", "Groundnut", "Soyabean", "Tur", "Gram", "Mustard",
        "Barley", "Sorghum", "Pearl Millet", "Finger Millet", "Ragi", "Jowar", "Bajra", "Pulses"
      ],
      timePeriods: ['year', 'month', 'decade', 'century', 'annual', 'seasonal', 'recent', 'last'],
      numbers: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
    };
  }

  /**
   * Process a user query and extract intent and entities
   * @param {string} query - User's natural language query
   * @returns {object} - Processed query with intent and entities
   */
  processQuery(query) {
    // Clean and tokenize the query
    const tokens = this.tokenizeAndClean(query);
    
    // Determine the intent
    const intent = this.determineIntent(tokens);
    
    // Extract entities
    const entities = this.extractEntities(query, tokens);
    
    // Extract parameters
    const parameters = this.extractParameters(query, tokens);
    
    return {
      originalQuery: query,
      tokens: tokens,
      intent: intent,
      entities: entities,
      parameters: parameters,
      confidence: this.calculateConfidence(intent, entities)
    };
  }

  /**
   * Tokenize and clean text
   * @param {string} text - Text to tokenize
   * @returns {Array} - Array of cleaned tokens
   */
  tokenizeAndClean(text) {
    if (!text) return [];
    
    // Tokenize
    const tokens = this.tokenizer.tokenize(text.toLowerCase());
    
    // Remove stopwords and punctuation
    return tokens.filter(token => {
      return token.length > 1 && 
             !this.stopwords.has(token) && 
             !/^[^\w]+$/.test(token); // Remove tokens that are only punctuation
    });
  }

  /**
   * Determine the intent of the query
   * @param {Array} tokens - Tokenized query
   * @returns {string} - Intent category
   */
  determineIntent(tokens) {
    // Count matches for each pattern
    const intentScores = {};
    
    for (const [intent, keywords] of Object.entries(this.questionPatterns)) {
      intentScores[intent] = tokens.filter(token => 
        keywords.includes(token) || 
        keywords.some(keyword => token.includes(keyword))
      ).length;
    }
    
    // Find the intent with the highest score
    let maxScore = 0;
    let determinedIntent = 'general'; // Default intent
    
    for (const [intent, score] of Object.entries(intentScores)) {
      if (score > maxScore) {
        maxScore = score;
        determinedIntent = intent;
      }
    }
    
    return determinedIntent;
  }

  /**
   * Extract entities from the query
   * @param {string} query - Original query
   * @param {Array} tokens - Tokenized query
   * @returns {object} - Extracted entities
   */
  extractEntities(query, tokens) {
    const entities = {
      states: [],
      crops: [],
      districts: [],
      timePeriods: [],
      numbers: []
    };
    
    // Extract states
    entities.states = this.extractStates(query);
    
    // Extract crops
    entities.crops = this.extractCrops(query);
    
    // Extract time periods
    entities.timePeriods = this.extractTimePeriods(query);
    
    // Extract numbers
    entities.numbers = this.extractNumbers(query);
    
    // Extract districts (more complex - would need a comprehensive list or NER)
    entities.districts = this.extractPotentialDistricts(query, entities.states);
    
    return entities;
  }

  /**
   * Extract states mentioned in the query
   * @param {string} query - Query text
   * @returns {Array} - Array of states found
   */
  extractStates(query) {
    const foundStates = [];
    const lowerQuery = query.toLowerCase();
    
    for (const state of this.entityTypes.states) {
      if (lowerQuery.includes(state.toLowerCase())) {
        foundStates.push(state);
      }
    }
    
    return foundStates;
  }

  /**
   * Extract crops mentioned in the query
   * @param {string} query - Query text
   * @returns {Array} - Array of crops found
   */
  extractCrops(query) {
    const foundCrops = [];
    const lowerQuery = query.toLowerCase();
    
    for (const crop of this.entityTypes.crops) {
      if (lowerQuery.includes(crop.toLowerCase())) {
        foundCrops.push(crop);
      }
    }
    
    return foundCrops;
  }

  /**
   * Extract time periods mentioned in the query
   * @param {string} query - Query text
   * @returns {Array} - Array of time periods found
   */
  extractTimePeriods(query) {
    const foundPeriods = [];
    const lowerQuery = query.toLowerCase();
    
    for (const period of this.entityTypes.timePeriods) {
      if (lowerQuery.includes(period)) {
        foundPeriods.push(period);
      }
    }
    
    // Also look for specific years
    const yearMatches = query.match(/\b(19|20)\d{2}\b/g);
    if (yearMatches) {
      foundPeriods.push(...yearMatches);
    }
    
    return foundPeriods;
  }

  /**
   * Extract numbers mentioned in the query
   * @param {string} query - Query text
   * @returns {Array} - Array of numbers found
   */
  extractNumbers(query) {
    const foundNumbers = [];
    
    // Look for digit numbers
    const digitMatches = query.match(/\b\d+\b/g);
    if (digitMatches) {
      foundNumbers.push(...digitMatches.map(Number));
    }
    
    // Look for word numbers
    const lowerQuery = query.toLowerCase();
    for (const [index, wordNumber] of this.entityTypes.numbers.entries()) {
      if (lowerQuery.includes(wordNumber)) {
        foundNumbers.push(index + 1);
      }
    }
    
    return [...new Set(foundNumbers)]; // Remove duplicates
  }

  /**
   * Extract potential districts from the query
   * @param {string} query - Query text
   * @param {Array} knownStates - States already identified
   * @returns {Array} - Array of potential districts
   */
  extractPotentialDistricts(query, knownStates) {
    // This is a simplified implementation
    // In a real system, you would have a comprehensive list of districts for each state
    const potentialDistricts = [];
    
    // For prototype, we'll just return some common district names
    // that aren't also state names
    const commonDistricts = [
      'Pune', 'Mumbai', 'Nashik', 'Nagpur', 'Aurangabad', 'Solapur', 'Amravati',
      'Kolhapur', 'Sangli', 'Satara', 'Ratnagiri', 'Sindhudurg', 'Raigad', 'Thane',
      'Palghar', 'Nanded', 'Latur', 'Parbhani', 'Jalna', 'Beed', 'Osmanabad', 'Washim',
      'Hingoli', 'Gadchiroli', 'Chandrapur', 'Yavatmal', 'Akola', 'Buldhana', 'Jalgaon',
      'Dhule', 'Nandurbar', 'Ahmednagar'
    ];
    
    const lowerQuery = query.toLowerCase();
    
    for (const district of commonDistricts) {
      if (lowerQuery.includes(district.toLowerCase())) {
        potentialDistricts.push(district);
      }
    }
    
    return potentialDistricts;
  }

  /**
   * Extract parameters from the query
   * @param {string} query - Query text
   * @param {Array} tokens - Tokenized query
   * @returns {object} - Extracted parameters
   */
  extractParameters(query, tokens) {
    const parameters = {};
    
    // Extract N value (for "last N years")
    const nMatch = query.match(/last\s+(\d+)\s+years?/i);
    if (nMatch) {
      parameters.lastNYears = parseInt(nMatch[1]);
    }
    
    // Extract M value (for "top M crops")
    const mMatch = query.match(/top\s+(\d+)\s+/i);
    if (mMatch) {
      parameters.topM = parseInt(mMatch[1]);
    }
    
    // Check for specific keywords
    parameters.includeClimateData = query.toLowerCase().includes('climate') || 
                                   query.toLowerCase().includes('rainfall') || 
                                   query.toLowerCase().includes('temperature');
    
    parameters.includeAgricultureData = query.toLowerCase().includes('crop') || 
                                       query.toLowerCase().includes('agriculture') || 
                                       query.toLowerCase().includes('production');
    
    return parameters;
  }

  /**
   * Calculate confidence level for the interpretation
   * @param {string} intent - Determined intent
   * @param {object} entities - Extracted entities
   * @returns {number} - Confidence level (0-1)
   */
  calculateConfidence(intent, entities) {
    let confidence = 0.5; // Base confidence
    
    // Increase confidence based on number of entities found
    const entityCount = Object.values(entities).flat().length;
    confidence += Math.min(entityCount * 0.1, 0.3);
    
    // Increase confidence for specific intents
    if (intent !== 'general') {
      confidence += 0.1;
    }
    
    // Cap at 1.0
    return Math.min(confidence, 1.0);
  }

  /**
   * Generate a structured query based on the processed input
   * @param {object} processedQuery - Processed query object
   * @returns {object} - Structured query for data fetching
   */
  generateStructuredQuery(processedQuery) {
    const { intent, entities, parameters } = processedQuery;
    
    const structuredQuery = {
      intent: intent,
      states: entities.states,
      crops: entities.crops,
      districts: entities.districts,
      timePeriods: entities.timePeriods,
      numbers: entities.numbers,
      parameters: parameters,
      requiredData: []
    };
    
    // Determine what data is needed based on intent
    switch (intent) {
      case 'comparison':
        structuredQuery.requiredData.push('agriculture', 'climate');
        break;
      case 'trend':
        structuredQuery.requiredData.push('agriculture', 'climate');
        break;
      case 'policy':
        structuredQuery.requiredData.push('agriculture', 'climate');
        break;
      case 'identification':
        structuredQuery.requiredData.push('agriculture');
        break;
      case 'correlation':
        structuredQuery.requiredData.push('agriculture', 'climate');
        break;
      default:
        // Default to both if not sure
        structuredQuery.requiredData.push('agriculture', 'climate');
    }
    
    return structuredQuery;
  }
}

module.exports = NLPProcessor;