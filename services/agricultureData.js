const DataFetcher = require('./dataFetcher');
const CitationManager = require('./citationManager');

class AgricultureDataService extends DataFetcher {
  constructor() {
    super();
    this.citationManager = new CitationManager();
    // Base URLs for agriculture data APIs
    this.baseUrls = {
      cropProduction: 'https://api.data.gov.in/resource/ crop_production_api_endpoint',
      areaYield: 'https://api.data.gov.in/resource/ area_yield_api_endpoint',
      seedData: 'https://api.data.gov.in/resource/ seed_data_api_endpoint'
    };
  }

  /**
   * Fetch crop production data for a specific state/district and year
   * @param {string} state - State name
   * @param {string} district - District name (optional)
   * @param {number} year - Year (optional)
   * @param {number} limit - Number of records to fetch (default: 1000)
   * @returns {Promise<Array>} - Crop production data
   */
  async getCropProductionData(state, district = null, year = null, limit = 1000) {
    try {
      const params = {
        format: 'json',
        limit: limit,
        filters: {}
      };

      // Add filters if provided
      if (state) {
        params.filters.state = state;
      }
      
      if (district) {
        params.filters.district = district;
      }
      
      if (year) {
        params.filters.year = year;
      }

      // For prototype, we'll return sample data structure
      // In a real implementation, this would call the actual API
      const sampleData = {
        "success": true,
        "records": [
          {
            "state": state || "Maharashtra",
            "district": district || "Pune",
            "crop": "Rice",
            "year": year || "2020",
            "season": "Kharif",
            "area": "12000",
            "production": "24000",
            "yield": "2000",
            "source": "Ministry of Agriculture - Crop Production Statistics"
          },
          {
            "state": state || "Maharashtra",
            "district": district || "Pune",
            "crop": "Wheat",
            "year": year || "2020",
            "season": "Rabi",
            "area": "8000",
            "production": "16000",
            "yield": "2000",
            "source": "Ministry of Agriculture - Crop Production Statistics"
          }
        ]
      };

      // Track data source for citation
      const sourceId = 'agriculture_crop_production';
      const sourceInfo = {
        name: 'Ministry of Agriculture - Crop Production Statistics',
        url: 'https://data.gov.in',
        description: 'State/ District-wise Crop Production Statistics from Ministry of Agriculture & Farmers Welfare',
        dataPoints: [
          { state, district, year, recordCount: sampleData.records.length }
        ]
      };

      this.citationManager.trackDataPoint(sourceId, sourceInfo, {
        state,
        district,
        year,
        recordCount: sampleData.records.length,
        dataType: 'crop_production'
      });

      return sampleData.records;
    } catch (error) {
      console.error('Error fetching crop production data:', error.message);
      throw new Error(`Failed to fetch crop production data: ${error.message}`);
    }
  }

  /**
   * Fetch area and yield data for crops
   * @param {string} state - State name
   * @param {string} crop - Crop name (optional)
   * @param {number} startYear - Start year for data range
   * @param {number} endYear - End year for data range
   * @returns {Promise<Array>} - Area and yield data
   */
  async getAreaYieldData(state, crop = null, startYear = null, endYear = null) {
    try {
      // For prototype, we'll return sample data structure
      const sampleData = {
        "success": true,
        "records": [
          {
            "state": state || "Maharashtra",
            "crop": crop || "Rice",
            "year": "2018",
            "season": "Kharif",
            "area": "11500",
            "production": "23000",
            "yield": "2000",
            "source": "Ministry of Agriculture - Area and Yield Statistics"
          },
          {
            "state": state || "Maharashtra",
            "crop": crop || "Rice",
            "year": "2019",
            "season": "Kharif",
            "area": "11800",
            "production": "23600",
            "yield": "2000",
            "source": "Ministry of Agriculture - Area and Yield Statistics"
          },
          {
            "state": state || "Maharashtra",
            "crop": crop || "Rice",
            "year": "2020",
            "season": "Kharif",
            "area": "12000",
            "production": "24000",
            "yield": "2000",
            "source": "Ministry of Agriculture - Area and Yield Statistics"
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
      const sourceId = 'agriculture_area_yield';
      const sourceInfo = {
        name: 'Ministry of Agriculture - Area and Yield Statistics',
        url: 'https://data.gov.in',
        description: 'State/ District-wise Area and Yield Statistics from Ministry of Agriculture & Farmers Welfare',
        dataPoints: [
          { state, crop, startYear, endYear, recordCount: filteredRecords.length }
        ]
      };

      this.citationManager.trackDataPoint(sourceId, sourceInfo, {
        state,
        crop,
        startYear,
        endYear,
        recordCount: filteredRecords.length,
        dataType: 'area_yield'
      });

      return filteredRecords;
    } catch (error) {
      console.error('Error fetching area and yield data:', error.message);
      throw new Error(`Failed to fetch area and yield data: ${error.message}`);
    }
  }

  /**
   * Fetch seed requirement and availability data
   * @param {string} cropType - Type of crop
   * @param {number} year - Year
   * @returns {Promise<Array>} - Seed data
   */
  async getSeedData(cropType, year) {
    try {
      // For prototype, we'll return sample data structure
      const sampleData = {
        "success": true,
        "records": [
          {
            "crop_type": cropType || "Kharif",
            "year": year || "2020",
            "season": "Kharif",
            "requirement": "150000",
            "availability": "145000",
            "shortfall": "5000",
            "source": "Ministry of Agriculture - Seed Requirement and Availability"
          }
        ]
      };

      // Track data source for citation
      const sourceId = 'agriculture_seed_data';
      const sourceInfo = {
        name: 'Ministry of Agriculture - Seed Requirement and Availability',
        url: 'https://data.gov.in',
        description: 'Year/Season-wise Requirement and Availability of Certified/Quality Seeds',
        dataPoints: [
          { cropType, year, recordCount: sampleData.records.length }
        ]
      };

      this.citationManager.trackDataPoint(sourceId, sourceInfo, {
        cropType,
        year,
        recordCount: sampleData.records.length,
        dataType: 'seed_data'
      });

      return sampleData.records;
    } catch (error) {
      console.error('Error fetching seed data:', error.message);
      throw new Error(`Failed to fetch seed data: ${error.message}`);
    }
  }

  /**
   * Get list of available crops for a state
   * @param {string} state - State name
   * @returns {Promise<Array>} - List of crops
   */
  async getAvailableCrops(state) {
    try {
      // For prototype, we'll return sample data
      return [
        "Rice",
        "Wheat",
        "Maize",
        "Sugarcane",
        "Cotton",
        "Groundnut",
        "Soyabean",
        "Tur",
        "Gram",
        "Mustard"
      ];
    } catch (error) {
      console.error('Error fetching crop list:', error.message);
      throw new Error(`Failed to fetch crop list: ${error.message}`);
    }
  }

  /**
   * Get list of available states
   * @returns {Promise<Array>} - List of states
   */
  async getAvailableStates() {
    try {
      // For prototype, we'll return sample data
      return [
        "Andhra Pradesh",
        "Arunachal Pradesh",
        "Assam",
        "Bihar",
        "Chhattisgarh",
        "Goa",
        "Gujarat",
        "Haryana",
        "Himachal Pradesh",
        "Jharkhand",
        "Karnataka",
        "Kerala",
        "Madhya Pradesh",
        "Maharashtra",
        "Manipur",
        "Meghalaya",
        "Mizoram",
        "Nagaland",
        "Odisha",
        "Punjab",
        "Rajasthan",
        "Sikkim",
        "Tamil Nadu",
        "Telangana",
        "Tripura",
        "Uttar Pradesh",
        "Uttarakhand",
        "West Bengal"
      ];
    } catch (error) {
      console.error('Error fetching state list:', error.message);
      throw new Error(`Failed to fetch state list: ${error.message}`);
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

module.exports = AgricultureDataService;