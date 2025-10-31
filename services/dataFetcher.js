const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');
const csv = require('csv-parser');
const Papa = require('papaparse');

class DataFetcher {
  constructor() {
    this.cache = new Map();
    this.cacheDuration = parseInt(process.env.CACHE_DURATION) || 3600000; // 1 hour default
  }

  /**
   * Fetch data from data.gov.in API
   * @param {string} apiUrl - The API endpoint URL
   * @param {object} params - Query parameters
   * @returns {Promise<object>} - The API response data
   */
  async fetchDataGovData(apiUrl, params = {}) {
    try {
      const cacheKey = `datagov_${apiUrl}_${JSON.stringify(params)}`;
      
      // Check cache first
      if (this.isCached(cacheKey)) {
        console.log('Returning cached data for:', cacheKey);
        return this.cache.get(cacheKey).data;
      }

      // Add API key to params
      const config = {
        params: {
          api_key: process.env.DATA_GOV_API_KEY,
          ...params
        },
        timeout: 10000 // 10 second timeout
      };

      console.log('Fetching data from:', apiUrl);
      const response = await axios.get(apiUrl, config);
      
      // Cache the response
      this.cache.set(cacheKey, {
        data: response.data,
        timestamp: Date.now()
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching data from data.gov.in:', error.message);
      throw new Error(`Failed to fetch data: ${error.message}`);
    }
  }

  /**
   * Fetch data from IMD API
   * @param {string} apiUrl - The API endpoint URL
   * @param {object} params - Query parameters
   * @returns {Promise<object>} - The API response data
   */
  async fetchIMDData(apiUrl, params = {}) {
    try {
      const cacheKey = `imd_${apiUrl}_${JSON.stringify(params)}`;
      
      // Check cache first
      if (this.isCached(cacheKey)) {
        console.log('Returning cached data for:', cacheKey);
        return this.cache.get(cacheKey).data;
      }

      // Add API key to headers
      const config = {
        params: params,
        headers: {
          'Authorization': `Bearer ${process.env.IMD_API_KEY}`
        },
        timeout: 10000 // 10 second timeout
      };

      console.log('Fetching data from IMD API:', apiUrl);
      const response = await axios.get(apiUrl, config);
      
      // Cache the response
      this.cache.set(cacheKey, {
        data: response.data,
        timestamp: Date.now()
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching data from IMD API:', error.message);
      throw new Error(`Failed to fetch IMD data: ${error.message}`);
    }
  }

  /**
   * Download and parse CSV data from a URL
   * @param {string} url - The URL to download CSV from
   * @returns {Promise<Array>} - Parsed CSV data as array of objects
   */
  async fetchCSVData(url) {
    try {
      const cacheKey = `csv_${url}`;
      
      // Check cache first
      if (this.isCached(cacheKey)) {
        console.log('Returning cached CSV data for:', cacheKey);
        return this.cache.get(cacheKey).data;
      }

      console.log('Downloading CSV data from:', url);
      const response = await axios.get(url, {
        responseType: 'stream',
        timeout: 15000 // 15 second timeout
      });

      const results = [];
      
      return new Promise((resolve, reject) => {
        response.data
          .pipe(csv())
          .on('data', (data) => results.push(data))
          .on('end', () => {
            // Cache the parsed data
            this.cache.set(cacheKey, {
              data: results,
              timestamp: Date.now()
            });
            resolve(results);
          })
          .on('error', (error) => {
            reject(new Error(`Failed to parse CSV data: ${error.message}`));
          });
      });
    } catch (error) {
      console.error('Error fetching CSV data:', error.message);
      throw new Error(`Failed to fetch CSV data: ${error.message}`);
    }
  }

  /**
   * Parse local CSV file
   * @param {string} filePath - Path to the CSV file
   * @returns {Promise<Array>} - Parsed CSV data as array of objects
   */
  async parseLocalCSV(filePath) {
    try {
      const fileContent = await fs.readFile(filePath, 'utf8');
      const results = Papa.parse(fileContent, {
        header: true,
        skipEmptyLines: true
      });
      
      return results.data;
    } catch (error) {
      console.error('Error parsing local CSV file:', error.message);
      throw new Error(`Failed to parse local CSV file: ${error.message}`);
    }
  }

  /**
   * Save data to local file for caching
   * @param {string} filename - Name of the file to save
   * @param {object} data - Data to save
   * @returns {Promise<void>}
   */
  async saveDataToFile(filename, data) {
    try {
      const filePath = path.join(__dirname, '..', 'data', filename);
      await fs.writeFile(filePath, JSON.stringify(data, null, 2));
      console.log('Data saved to:', filePath);
    } catch (error) {
      console.error('Error saving data to file:', error.message);
    }
  }

  /**
   * Load data from local file
   * @param {string} filename - Name of the file to load
   * @returns {Promise<object>} - Loaded data
   */
  async loadDataFromFile(filename) {
    try {
      const filePath = path.join(__dirname, '..', 'data', filename);
      const fileContent = await fs.readFile(filePath, 'utf8');
      return JSON.parse(fileContent);
    } catch (error) {
      console.error('Error loading data from file:', error.message);
      return null;
    }
  }

  /**
   * Check if data is cached and still valid
   * @param {string} key - Cache key
   * @returns {boolean} - Whether data is cached and valid
   */
  isCached(key) {
    if (!this.cache.has(key)) {
      return false;
    }

    const cachedItem = this.cache.get(key);
    const now = Date.now();
    return (now - cachedItem.timestamp) < this.cacheDuration;
  }

  /**
   * Clear expired cache entries
   */
  clearExpiredCache() {
    const now = Date.now();
    for (const [key, value] of this.cache.entries()) {
      if ((now - value.timestamp) >= this.cacheDuration) {
        this.cache.delete(key);
      }
    }
  }

  /**
   * Get cache statistics
   * @returns {object} - Cache statistics
   */
  getCacheStats() {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }
}

module.exports = DataFetcher;