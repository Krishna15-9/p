class CitationManager {
  constructor() {
    // Store all cited sources
    this.sources = new Map();
    
    // Define standard citation formats
    this.citationFormats = {
      'data.gov.in': {
        name: 'Ministry of Agriculture - Crop Production Statistics',
        url: 'https://data.gov.in',
        accessed: new Date().toISOString().split('T')[0],
        format: 'Government of India. ({{year}}). {{name}}. Open Government Data Platform India. Retrieved {{accessed}} from {{url}}'
      },
      'imd': {
        name: 'India Meteorological Department - Rainfall and Temperature Data',
        url: 'https://mausam.imd.gov.in',
        accessed: new Date().toISOString().split('T')[0],
        format: 'India Meteorological Department. ({{year}}). {{name}}. Retrieved {{accessed}} from {{url}}'
      }
    };
  }

  /**
   * Add a source to the citation manager
   * @param {string} sourceId - Unique identifier for the source
   * @param {object} sourceInfo - Information about the source
   * @returns {string} - Citation ID
   */
  addSource(sourceId, sourceInfo) {
    const citationId = this.generateCitationId(sourceId);
    
    const citation = {
      id: citationId,
      sourceId: sourceId,
      name: sourceInfo.name || sourceId,
      url: sourceInfo.url || '',
      description: sourceInfo.description || '',
      accessed: sourceInfo.accessed || new Date().toISOString(),
      dataPoints: sourceInfo.dataPoints || [],
      citationText: this.generateCitationText(sourceInfo)
    };
    
    this.sources.set(citationId, citation);
    return citationId;
  }

  /**
   * Generate a citation ID
   * @param {string} sourceId - Source identifier
   * @returns {string} - Citation ID
   */
  generateCitationId(sourceId) {
    // Create a simple hash of the source ID
    let hash = 0;
    for (let i = 0; i < sourceId.length; i++) {
      const char = sourceId.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return `CIT-${Math.abs(hash).toString(16).substring(0, 6).toUpperCase()}`;
  }

  /**
   * Generate citation text based on source information
   * @param {object} sourceInfo - Source information
   * @returns {string} - Formatted citation text
   */
  generateCitationText(sourceInfo) {
    // Determine citation format based on source
    let format = '{{name}}. Retrieved {{accessed}} from {{url}}';
    
    if (sourceInfo.url && sourceInfo.url.includes('data.gov.in')) {
      format = this.citationFormats['data.gov.in'].format;
    } else if (sourceInfo.url && sourceInfo.url.includes('imd.gov.in') || sourceInfo.url.includes('mausam.imd.gov.in')) {
      format = this.citationFormats['imd'].format;
    }
    
    // Replace placeholders
    const year = new Date(sourceInfo.accessed || new Date()).getFullYear();
    const accessed = sourceInfo.accessed ? 
      new Date(sourceInfo.accessed).toISOString().split('T')[0] : 
      new Date().toISOString().split('T')[0];
    
    return format
      .replace('{{year}}', year)
      .replace('{{name}}', sourceInfo.name || 'Data Source')
      .replace('{{accessed}}', accessed)
      .replace('{{url}}', sourceInfo.url || 'N/A');
  }

  /**
   * Get a specific citation by ID
   * @param {string} citationId - Citation ID
   * @returns {object|null} - Citation object or null if not found
   */
  getCitation(citationId) {
    return this.sources.get(citationId) || null;
  }

  /**
   * Get all citations
   * @returns {Array} - Array of all citations
   */
  getAllCitations() {
    return Array.from(this.sources.values());
  }

  /**
   * Add a data point to a source
   * @param {string} citationId - Citation ID
   * @param {object} dataPoint - Data point information
   */
  addDataPoint(citationId, dataPoint) {
    const citation = this.sources.get(citationId);
    if (citation) {
      citation.dataPoints.push({
        ...dataPoint,
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Get data points for a specific source
   * @param {string} citationId - Citation ID
   * @returns {Array} - Array of data points
   */
  getDataPoints(citationId) {
    const citation = this.sources.get(citationId);
    return citation ? citation.dataPoints : [];
  }

  /**
   * Generate a bibliography of all sources
   * @returns {Array} - Array of formatted citations
   */
  generateBibliography() {
    const bibliography = [];
    
    for (const citation of this.sources.values()) {
      bibliography.push({
        id: citation.id,
        text: citation.citationText,
        url: citation.url,
        accessed: citation.accessed
      });
    }
    
    return bibliography;
  }

  /**
   * Track a data point with automatic source attribution
   * @param {string} sourceId - Source identifier
   * @param {object} sourceInfo - Source information
   * @param {object} dataPoint - Data point to track
   * @returns {string} - Citation ID
   */
  trackDataPoint(sourceId, sourceInfo, dataPoint) {
    // Add or get existing source
    let citationId = null;
    
    // Check if source already exists
    for (const [id, citation] of this.sources.entries()) {
      if (citation.sourceId === sourceId) {
        citationId = id;
        break;
      }
    }
    
    // If not found, add new source
    if (!citationId) {
      citationId = this.addSource(sourceId, sourceInfo);
    }
    
    // Add data point to source
    this.addDataPoint(citationId, dataPoint);
    
    return citationId;
  }

  /**
   * Generate in-text citation markers
   * @param {Array} citationIds - Array of citation IDs
   * @returns {string} - Formatted in-text citation
   */
  generateInTextCitation(citationIds) {
    if (!citationIds || citationIds.length === 0) {
      return '';
    }
    
    if (citationIds.length === 1) {
      return `[${citationIds[0]}]`;
    }
    
    // For multiple citations, list them
    return `[${citationIds.join(', ')}]`;
  }

  /**
   * Clear all citations
   */
  clear() {
    this.sources.clear();
  }

  /**
   * Get citation statistics
   * @returns {object} - Statistics about citations
   */
  getStatistics() {
    const stats = {
      totalSources: this.sources.size,
      totalDataPoints: 0,
      sourcesByType: {}
    };
    
    for (const citation of this.sources.values()) {
      stats.totalDataPoints += citation.dataPoints.length;
      
      // Categorize by source type
      let sourceType = 'other';
      if (citation.url.includes('data.gov.in')) {
        sourceType = 'data.gov.in';
      } else if (citation.url.includes('imd.gov.in') || citation.url.includes('mausam.imd.gov.in')) {
        sourceType = 'imd';
      }
      
      if (!stats.sourcesByType[sourceType]) {
        stats.sourcesByType[sourceType] = 0;
      }
      stats.sourcesByType[sourceType]++;
    }
    
    return stats;
  }
}

module.exports = CitationManager;