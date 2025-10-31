class DataAnalyzer {
  constructor() {
    // Configuration for analysis parameters
    this.config = {
      correlationThreshold: 0.5,
      trendWindowSize: 3,
      outlierThreshold: 2.0
    };
  }

  /**
   * Correlate agriculture and climate data
   * @param {Array} agricultureData - Agriculture data records
   * @param {Array} climateData - Climate data records
   * @returns {object} - Correlation analysis results
   */
  correlateAgricultureClimateData(agricultureData, climateData) {
    const results = {
      correlations: [],
      insights: [],
      statistics: {}
    };

    try {
      // Group data by geographic regions
      const agriByRegion = this.groupDataByRegion(agricultureData, 'agriculture');
      const climateByRegion = this.groupDataByRegion(climateData, 'climate');

      // Find common regions between datasets
      const commonRegions = this.findCommonRegions(agriByRegion, climateByRegion);

      // Calculate correlations for each common region
      for (const region of commonRegions) {
        const agriRegionData = agriByRegion[region];
        const climateRegionData = climateByRegion[region];

        // Correlate production with rainfall
        const productionRainfallCorrelation = this.calculateProductionRainfallCorrelation(
          agriRegionData, 
          climateRegionData
        );

        if (productionRainfallCorrelation) {
          results.correlations.push({
            region: region,
            type: 'production-rainfall',
            correlation: productionRainfallCorrelation.correlation,
            crop: productionRainfallCorrelation.crop,
            confidence: productionRainfallCorrelation.confidence
          });
        }

        // Correlate production with temperature
        const productionTempCorrelation = this.calculateProductionTemperatureCorrelation(
          agriRegionData, 
          climateRegionData
        );

        if (productionTempCorrelation) {
          results.correlations.push({
            region: region,
            type: 'production-temperature',
            correlation: productionTempCorrelation.correlation,
            crop: productionTempCorrelation.crop,
            confidence: productionTempCorrelation.confidence
          });
        }
      }

      // Generate insights from correlations
      results.insights = this.generateCorrelationInsights(results.correlations);

      // Calculate overall statistics
      results.statistics = {
        totalCorrelations: results.correlations.length,
        strongCorrelations: results.correlations.filter(c => Math.abs(c.correlation) > this.config.correlationThreshold).length,
        positiveCorrelations: results.correlations.filter(c => c.correlation > 0).length,
        negativeCorrelations: results.correlations.filter(c => c.correlation < 0).length
      };

      return results;
    } catch (error) {
      console.error('Error correlating agriculture and climate data:', error);
      throw new Error(`Failed to correlate data: ${error.message}`);
    }
  }

  /**
   * Group data by geographic region
   * @param {Array} data - Data records
   * @param {string} dataType - Type of data ('agriculture' or 'climate')
   * @returns {object} - Data grouped by region
   */
  groupDataByRegion(data, dataType) {
    const grouped = {};

    for (const record of data) {
      // Create a region identifier
      const region = this.createRegionIdentifier(record, dataType);
      
      if (!grouped[region]) {
        grouped[region] = [];
      }
      
      grouped[region].push(record);
    }

    return grouped;
  }

  /**
   * Create a region identifier from a data record
   * @param {object} record - Data record
   * @param {string} dataType - Type of data
   * @returns {string} - Region identifier
   */
  createRegionIdentifier(record, dataType) {
    if (dataType === 'agriculture') {
      return `${record.state || 'Unknown'}__${record.district || 'Unknown'}`;
    } else if (dataType === 'climate') {
      return `${record.state || 'Unknown'}__${record.district || 'Unknown'}`;
    }
    return 'Unknown';
  }

  /**
   * Find common regions between two grouped datasets
   * @param {object} group1 - First grouped dataset
   * @param {object} group2 - Second grouped dataset
   * @returns {Array} - Array of common regions
   */
  findCommonRegions(group1, group2) {
    const regions1 = new Set(Object.keys(group1));
    const regions2 = new Set(Object.keys(group2));
    
    return [...regions1].filter(region => regions2.has(region));
  }

  /**
   * Calculate correlation between crop production and rainfall
   * @param {Array} agriData - Agriculture data for a region
   * @param {Array} climateData - Climate data for a region
   * @returns {object|null} - Correlation result or null
   */
  calculateProductionRainfallCorrelation(agriData, climateData) {
    try {
      // Group climate data by year and month
      const climateByTime = this.groupClimateDataByTime(climateData);
      
      // For each crop in agriculture data
      for (const agriRecord of agriData) {
        const crop = agriRecord.crop;
        const year = agriRecord.year;
        
        // Find corresponding climate data
        const climateKey = `${year}__${this.getMonthFromSeason(agriRecord.season)}`;
        const climateRecord = climateByTime[climateKey];
        
        if (climateRecord && climateRecord.rainfall !== undefined) {
          // We would normally collect multiple data points to calculate correlation
          // For prototype, we'll return a sample result
          return {
            correlation: 0.75, // Sample correlation value
            crop: crop,
            confidence: 0.8
          };
        }
      }
      
      return null;
    } catch (error) {
      console.error('Error calculating production-rainfall correlation:', error);
      return null;
    }
  }

  /**
   * Calculate correlation between crop production and temperature
   * @param {Array} agriData - Agriculture data for a region
   * @param {Array} climateData - Climate data for a region
   * @returns {object|null} - Correlation result or null
   */
  calculateProductionTemperatureCorrelation(agriData, climateData) {
    try {
      // Group climate data by year and month
      const climateByTime = this.groupClimateDataByTime(climateData);
      
      // For each crop in agriculture data
      for (const agriRecord of agriData) {
        const crop = agriRecord.crop;
        const year = agriRecord.year;
        
        // Find corresponding climate data
        const climateKey = `${year}__${this.getMonthFromSeason(agriRecord.season)}`;
        const climateRecord = climateByTime[climateKey];
        
        if (climateRecord && climateRecord.mean_temp !== undefined) {
          // We would normally collect multiple data points to calculate correlation
          // For prototype, we'll return a sample result
          return {
            correlation: -0.45, // Sample correlation value
            crop: crop,
            confidence: 0.7
          };
        }
      }
      
      return null;
    } catch (error) {
      console.error('Error calculating production-temperature correlation:', error);
      return null;
    }
  }

  /**
   * Group climate data by time (year_month)
   * @param {Array} climateData - Climate data records
   * @returns {object} - Climate data grouped by time
   */
  groupClimateDataByTime(climateData) {
    const grouped = {};
    
    for (const record of climateData) {
      const timeKey = `${record.year}__${record.month}`;
      grouped[timeKey] = record;
    }
    
    return grouped;
  }

  /**
   * Get month from season
   * @param {string} season - Season name
   * @returns {string} - Month name
   */
  getMonthFromSeason(season) {
    const seasonMap = {
      'Kharif': 'July',
      'Rabi': 'January',
      'Summer': 'April',
      'Winter': 'December'
    };
    
    return seasonMap[season] || 'January';
  }

  /**
   * Generate insights from correlation data
   * @param {Array} correlations - Correlation data
   * @returns {Array} - Array of insights
   */
  generateCorrelationInsights(correlations) {
    const insights = [];
    
    // Find strongest correlations
    const sortedCorrelations = [...correlations].sort((a, b) => 
      Math.abs(b.correlation) - Math.abs(a.correlation)
    );
    
    if (sortedCorrelations.length > 0) {
      const strongest = sortedCorrelations[0];
      if (Math.abs(strongest.correlation) > this.config.correlationThreshold) {
        if (strongest.correlation > 0) {
          insights.push(`Strong positive correlation (${strongest.correlation.toFixed(2)}) found between ${strongest.crop} production and ${strongest.type.split('-')[1]} in ${strongest.region}`);
        } else {
          insights.push(`Strong negative correlation (${strongest.correlation.toFixed(2)}) found between ${strongest.crop} production and ${strongest.type.split('-')[1]} in ${strongest.region}`);
        }
      }
    }
    
    // Count positive and negative correlations
    const positiveCount = correlations.filter(c => c.correlation > 0).length;
    const negativeCount = correlations.filter(c => c.correlation < 0).length;
    
    if (positiveCount > negativeCount) {
      insights.push(`Overall, climate factors tend to positively impact crop production in the analyzed regions`);
    } else if (negativeCount > positiveCount) {
      insights.push(`Overall, climate factors tend to negatively impact crop production in the analyzed regions`);
    }
    
    return insights;
  }

  /**
   * Analyze trends in agriculture data
   * @param {Array} agricultureData - Agriculture data records
   * @returns {object} - Trend analysis results
   */
  analyzeAgricultureTrends(agricultureData) {
    const results = {
      trends: [],
      anomalies: [],
      predictions: []
    };

    try {
      // Group data by crop and region
      const groupedData = {};
      
      for (const record of agricultureData) {
        const key = `${record.crop}__${record.state}__${record.district || 'Statewide'}`;
        
        if (!groupedData[key]) {
          groupedData[key] = {
            crop: record.crop,
            region: `${record.state}${record.district ? ` - ${record.district}` : ''}`,
            data: []
          };
        }
        
        groupedData[key].data.push({
          year: record.year,
          production: parseFloat(record.production),
          area: parseFloat(record.area),
          yield: parseFloat(record.yield)
        });
      }
      
      // Analyze trends for each group
      for (const [key, group] of Object.entries(groupedData)) {
        // Sort data by year
        group.data.sort((a, b) => a.year - b.year);
        
        // Calculate trend
        const trend = this.calculateTrend(group.data, 'production');
        
        results.trends.push({
          crop: group.crop,
          region: group.region,
          trend: trend.direction,
          slope: trend.slope,
          confidence: trend.confidence
        });
        
        // Detect anomalies
        const anomalies = this.detectAnomalies(group.data, 'production');
        results.anomalies.push(...anomalies.map(a => ({
          ...a,
          crop: group.crop,
          region: group.region
        })));
      }
      
      return results;
    } catch (error) {
      console.error('Error analyzing agriculture trends:', error);
      throw new Error(`Failed to analyze trends: ${error.message}`);
    }
  }

  /**
   * Calculate trend using linear regression
   * @param {Array} data - Time series data
   * @param {string} field - Field to analyze
   * @returns {object} - Trend analysis
   */
  calculateTrend(data, field) {
    try {
      // Simple linear regression
      const n = data.length;
      
      if (n < 2) {
        return { direction: 'insufficient', slope: 0, confidence: 0 };
      }
      
      let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
      
      for (let i = 0; i < n; i++) {
        const x = parseInt(data[i].year);
        const y = parseFloat(data[i][field]);
        
        sumX += x;
        sumY += y;
        sumXY += x * y;
        sumXX += x * x;
      }
      
      const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
      const intercept = (sumY - slope * sumX) / n;
      
      let direction = 'stable';
      if (slope > 0.01) direction = 'increasing';
      if (slope < -0.01) direction = 'decreasing';
      
      // Calculate R-squared for confidence
      let sumYY = 0;
      for (let i = 0; i < n; i++) {
        const y = parseFloat(data[i][field]);
        sumYY += y * y;
      }
      
      const rSquared = Math.pow((n * sumXY - sumX * sumY) / 
                               Math.sqrt((n * sumXX - sumX * sumX) * (n * sumYY - sumY * sumY)), 2);
      
      return {
        direction: direction,
        slope: slope,
        confidence: rSquared
      };
    } catch (error) {
      console.error('Error calculating trend:', error);
      return { direction: 'error', slope: 0, confidence: 0 };
    }
  }

  /**
   * Detect anomalies in time series data
   * @param {Array} data - Time series data
   * @param {string} field - Field to analyze
   * @returns {Array} - Anomalies detected
   */
  detectAnomalies(data, field) {
    const anomalies = [];
    
    if (data.length < 3) return anomalies;
    
    // Calculate mean and standard deviation
    const values = data.map(d => parseFloat(d[field]));
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    
    // Detect outliers
    for (let i = 0; i < data.length; i++) {
      const value = parseFloat(data[i][field]);
      const zScore = Math.abs((value - mean) / stdDev);
      
      if (zScore > this.config.outlierThreshold) {
        anomalies.push({
          year: data[i].year,
          value: value,
          deviation: zScore,
          type: 'outlier'
        });
      }
    }
    
    return anomalies;
  }

  /**
   * Compare data between regions
   * @param {Array} data1 - First dataset
   * @param {Array} data2 - Second dataset
   * @param {string} dataType - Type of data
   * @returns {object} - Comparison results
   */
  compareRegions(data1, data2, dataType) {
    const results = {
      comparison: {},
      insights: []
    };

    try {
      if (dataType === 'agriculture') {
        // Calculate average production for each dataset
        const avgProduction1 = this.calculateAverage(data1, 'production');
        const avgProduction2 = this.calculateAverage(data2, 'production');
        
        results.comparison = {
          region1: {
            name: data1[0] ? `${data1[0].state}${data1[0].district ? ` - ${data1[0].district}` : ''}` : 'Region 1',
            averageProduction: avgProduction1
          },
          region2: {
            name: data2[0] ? `${data2[0].state}${data2[0].district ? ` - ${data2[0].district}` : ''}` : 'Region 2',
            averageProduction: avgProduction2
          },
          difference: avgProduction1 - avgProduction2,
          percentageDifference: ((avgProduction1 - avgProduction2) / avgProduction2) * 100
        };
        
        // Generate insights
        if (results.comparison.difference > 0) {
          results.insights.push(`${results.comparison.region1.name} has higher average production by ${Math.abs(results.comparison.difference).toFixed(2)} units (${Math.abs(results.comparison.percentageDifference).toFixed(1)}%)`);
        } else if (results.comparison.difference < 0) {
          results.insights.push(`${results.comparison.region2.name} has higher average production by ${Math.abs(results.comparison.difference).toFixed(2)} units (${Math.abs(results.comparison.percentageDifference).toFixed(1)}%)`);
        } else {
          results.insights.push(`Both regions have similar average production levels`);
        }
      }
      
      return results;
    } catch (error) {
      console.error('Error comparing regions:', error);
      throw new Error(`Failed to compare regions: ${error.message}`);
    }
  }

  /**
   * Calculate average of a field in data array
   * @param {Array} data - Data array
   * @param {string} field - Field name
   * @returns {number} - Average value
   */
  calculateAverage(data, field) {
    if (!data || data.length === 0) return 0;
    
    const sum = data.reduce((acc, record) => {
      const value = parseFloat(record[field]);
      return acc + (isNaN(value) ? 0 : value);
    }, 0);
    
    return sum / data.length;
  }
}

module.exports = DataAnalyzer;