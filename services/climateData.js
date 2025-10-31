const DataFetcher = require('./dataFetcher');
const CitationManager = require('./citationManager');

class ClimateDataService extends DataFetcher {
  constructor() {
    super();
    this.citationManager = new CitationManager();
    // Base URLs for IMD APIs
    this.baseUrls = {
      currentWeather: 'https://mausam.imd.gov.in/api/current_weather',
      districtForecast: 'https://mausam.imd.gov.in/api/district_forecast',
      rainfallData: 'https://mausam.imd.gov.in/api/rainfall_data',
      temperatureData: 'https://mausam.imd.gov.in/api/temperature_data'
    };
  }

  /**
   * Fetch current weather data for a city
   * @param {string} city - City name
   * @returns {Promise<object>} - Current weather data
   */
  async getCurrentWeather(city) {
    try {
      // For prototype, we'll return sample data structure
      const sampleData = {
        "city": city || "Pune",
        "temperature": "28.5",
        "humidity": "65",
        "pressure": "1013",
        "conditions": "Partly Cloudy",
        "timestamp": new Date().toISOString(),
        "source": "India Meteorological Department - Current Weather API"
      };

      // Track data source for citation
      const sourceId = 'imd_current_weather';
      const sourceInfo = {
        name: 'India Meteorological Department - Current Weather API',
        url: 'https://mausam.imd.gov.in',
        description: 'Current weather conditions from India Meteorological Department',
        dataPoints: [
          { city, timestamp: sampleData.timestamp }
        ]
      };

      this.citationManager.trackDataPoint(sourceId, sourceInfo, {
        city,
        timestamp: sampleData.timestamp,
        dataType: 'current_weather'
      });

      return sampleData;
    } catch (error) {
      console.error('Error fetching current weather data:', error.message);
      throw new Error(`Failed to fetch current weather data: ${error.message}`);
    }
  }

  /**
   * Fetch district-wise weather forecast
   * @param {string} state - State name
   * @param {string} district - District name
   * @returns {Promise<object>} - Weather forecast data
   */
  async getDistrictForecast(state, district) {
    try {
      // For prototype, we'll return sample data structure
      const sampleData = {
        "state": state || "Maharashtra",
        "district": district || "Pune",
        "forecast": [
          {
            "date": "2025-11-01",
            "max_temp": "32",
            "min_temp": "22",
            "conditions": "Sunny",
            "rainfall": "0"
          },
          {
            "date": "2025-11-02",
            "max_temp": "34",
            "min_temp": "23",
            "conditions": "Partly Cloudy",
            "rainfall": "0"
          },
          {
            "date": "2025-11-03",
            "max_temp": "31",
            "min_temp": "21",
            "conditions": "Rainy",
            "rainfall": "15"
          }
        ],
        "source": "India Meteorological Department - District Forecast API"
      };

      // Track data source for citation
      const sourceId = 'imd_district_forecast';
      const sourceInfo = {
        name: 'India Meteorological Department - District Forecast API',
        url: 'https://mausam.imd.gov.in',
        description: 'District-wise weather forecast from India Meteorological Department',
        dataPoints: [
          { state, district, recordCount: sampleData.forecast.length }
        ]
      };

      this.citationManager.trackDataPoint(sourceId, sourceInfo, {
        state,
        district,
        recordCount: sampleData.forecast.length,
        dataType: 'district_forecast'
      });

      return sampleData;
    } catch (error) {
      console.error('Error fetching district forecast:', error.message);
      throw new Error(`Failed to fetch district forecast: ${error.message}`);
    }
  }

  /**
   * Fetch rainfall data for a region
   * @param {string} state - State name
   * @param {string} district - District name (optional)
   * @param {number} startYear - Start year
   * @param {number} endYear - End year
   * @returns {Promise<Array>} - Rainfall data
   */
  async getRainfallData(state, district = null, startYear = null, endYear = null) {
    try {
      // For prototype, we'll return sample data structure
      const sampleData = {
        "records": [
          {
            "state": state || "Maharashtra",
            "district": district || "Pune",
            "year": "2018",
            "month": "June",
            "rainfall": "180.5",
            "departure": "5.2",
            "source": "India Meteorological Department - Rainfall Data"
          },
          {
            "state": state || "Maharashtra",
            "district": district || "Pune",
            "year": "2018",
            "month": "July",
            "rainfall": "220.3",
            "departure": "12.1",
            "source": "India Meteorological Department - Rainfall Data"
          },
          {
            "state": state || "Maharashtra",
            "district": district || "Pune",
            "year": "2018",
            "month": "August",
            "rainfall": "195.7",
            "departure": "-2.3",
            "source": "India Meteorological Department - Rainfall Data"
          },
          {
            "state": state || "Maharashtra",
            "district": district || "Pune",
            "year": "2019",
            "month": "June",
            "rainfall": "175.2",
            "departure": "0.8",
            "source": "India Meteorological Department - Rainfall Data"
          },
          {
            "state": state || "Maharashtra",
            "district": district || "Pune",
            "year": "2019",
            "month": "July",
            "rainfall": "210.6",
            "departure": "7.4",
            "source": "India Meteorological Department - Rainfall Data"
          },
          {
            "state": state || "Maharashtra",
            "district": district || "Pune",
            "year": "2019",
            "month": "August",
            "rainfall": "188.9",
            "departure": "-4.1",
            "source": "India Meteorological Department - Rainfall Data"
          },
          {
            "state": state || "Maharashtra",
            "district": district || "Pune",
            "year": "2020",
            "month": "June",
            "rainfall": "165.8",
            "departure": "-3.2",
            "source": "India Meteorological Department - Rainfall Data"
          },
          {
            "state": state || "Maharashtra",
            "district": district || "Pune",
            "year": "2020",
            "month": "July",
            "rainfall": "205.4",
            "departure": "2.6",
            "source": "India Meteorological Department - Rainfall Data"
          },
          {
            "state": state || "Maharashtra",
            "district": district || "Pune",
            "year": "2020",
            "month": "August",
            "rainfall": "192.3",
            "departure": "-1.7",
            "source": "India Meteorological Department - Rainfall Data"
          }
        ]
      };

      // Filter by year range if provided
      let filteredRecords = sampleData.records;
      if (startYear) {
        filteredRecords = filteredRecords.filter(record => parseInt(record.year) >= startYear);
      }
      if (endYear) {
        filteredRecords = filteredRecords.filter(record => parseInt(record.year) <= endYear);
      }

      // Track data source for citation
      const sourceId = 'imd_rainfall_data';
      const sourceInfo = {
        name: 'India Meteorological Department - Rainfall Data',
        url: 'https://mausam.imd.gov.in',
        description: 'Station and period wise rainfall data from India Meteorological Department',
        dataPoints: [
          { state, district, startYear, endYear, recordCount: filteredRecords.length }
        ]
      };

      this.citationManager.trackDataPoint(sourceId, sourceInfo, {
        state,
        district,
        startYear,
        endYear,
        recordCount: filteredRecords.length,
        dataType: 'rainfall_data'
      });

      return filteredRecords;
    } catch (error) {
      console.error('Error fetching rainfall data:', error.message);
      throw new Error(`Failed to fetch rainfall data: ${error.message}`);
    }
  }

  /**
   * Fetch temperature data for a region
   * @param {string} state - State name
   * @param {string} district - District name (optional)
   * @param {number} startYear - Start year
   * @param {number} endYear - End year
   * @returns {Promise<Array>} - Temperature data
   */
  async getTemperatureData(state, district = null, startYear = null, endYear = null) {
    try {
      // For prototype, we'll return sample data structure
      const sampleData = {
        "records": [
          {
            "state": state || "Maharashtra",
            "district": district || "Pune",
            "year": "2018",
            "month": "June",
            "max_temp": "34.2",
            "min_temp": "24.5",
            "mean_temp": "29.4",
            "source": "India Meteorological Department - Temperature Data"
          },
          {
            "state": state || "Maharashtra",
            "district": district || "Pune",
            "year": "2018",
            "month": "July",
            "max_temp": "32.8",
            "min_temp": "23.9",
            "mean_temp": "28.4",
            "source": "India Meteorological Department - Temperature Data"
          },
          {
            "state": state || "Maharashtra",
            "district": district || "Pune",
            "year": "2018",
            "month": "August",
            "max_temp": "31.5",
            "min_temp": "23.2",
            "mean_temp": "27.4",
            "source": "India Meteorological Department - Temperature Data"
          },
          {
            "state": state || "Maharashtra",
            "district": district || "Pune",
            "year": "2019",
            "month": "June",
            "max_temp": "33.9",
            "min_temp": "24.2",
            "mean_temp": "29.1",
            "source": "India Meteorological Department - Temperature Data"
          },
          {
            "state": state || "Maharashtra",
            "district": district || "Pune",
            "year": "2019",
            "month": "July",
            "max_temp": "32.5",
            "min_temp": "23.7",
            "mean_temp": "28.1",
            "source": "India Meteorological Department - Temperature Data"
          },
          {
            "state": state || "Maharashtra",
            "district": district || "Pune",
            "year": "2019",
            "month": "August",
            "max_temp": "31.2",
            "min_temp": "23.0",
            "mean_temp": "27.1",
            "source": "India Meteorological Department - Temperature Data"
          }
        ]
      };

      // Filter by year range if provided
      let filteredRecords = sampleData.records;
      if (startYear) {
        filteredRecords = filteredRecords.filter(record => parseInt(record.year) >= startYear);
      }
      if (endYear) {
        filteredRecords = filteredRecords.filter(record => parseInt(record.year) <= endYear);
      }

      // Track data source for citation
      const sourceId = 'imd_temperature_data';
      const sourceInfo = {
        name: 'India Meteorological Department - Temperature Data',
        url: 'https://mausam.imd.gov.in',
        description: 'Station and period wise temperature data from India Meteorological Department',
        dataPoints: [
          { state, district, startYear, endYear, recordCount: filteredRecords.length }
        ]
      };

      this.citationManager.trackDataPoint(sourceId, sourceInfo, {
        state,
        district,
        startYear,
        endYear,
        recordCount: filteredRecords.length,
        dataType: 'temperature_data'
      });

      return filteredRecords;
    } catch (error) {
      console.error('Error fetching temperature data:', error.message);
      throw new Error(`Failed to fetch temperature data: ${error.message}`);
    }
  }

  /**
   * Get annual rainfall summary for a state
   * @param {string} state - State name
   * @param {number} startYear - Start year
   * @param {number} endYear - End year
   * @returns {Promise<Array>} - Annual rainfall summary
   */
  async getAnnualRainfallSummary(state, startYear, endYear) {
    try {
      // Get detailed rainfall data
      const rainfallData = await this.getRainfallData(state, null, startYear, endYear);
      
      // Group by year and calculate annual totals
      const annualSummary = {};
      
      rainfallData.forEach(record => {
        const year = record.year;
        if (!annualSummary[year]) {
          annualSummary[year] = {
            year: year,
            total_rainfall: 0,
            state: state,
            source: "India Meteorological Department - Rainfall Data"
          };
        }
        annualSummary[year].total_rainfall += parseFloat(record.rainfall);
      });
      
      // Convert to array and sort by year
      const result = Object.values(annualSummary).sort((a, b) => a.year - b.year);

      // Track data source for citation
      const sourceId = 'imd_annual_rainfall_summary';
      const sourceInfo = {
        name: 'India Meteorological Department - Annual Rainfall Summary',
        url: 'https://mausam.imd.gov.in',
        description: 'Annual rainfall summary calculated from IMD data',
        dataPoints: [
          { state, startYear, endYear, recordCount: result.length }
        ]
      };

      this.citationManager.trackDataPoint(sourceId, sourceInfo, {
        state,
        startYear,
        endYear,
        recordCount: result.length,
        dataType: 'annual_rainfall_summary'
      });

      return result;
    } catch (error) {
      console.error('Error calculating annual rainfall summary:', error.message);
      throw new Error(`Failed to calculate annual rainfall summary: ${error.message}`);
    }
  }

  /**
   * Get citation manager
   * @returns {CitationManager} - Citation manager instance
   */
  getCitationManager() {
    return this.citationManager;
  }
}

module.exports = ClimateDataService;