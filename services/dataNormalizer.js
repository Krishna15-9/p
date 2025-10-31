class DataNormalizer {
  constructor() {
    // Standard mappings for state and district names
    this.stateMappings = {
      'maharashtra': 'Maharashtra',
      'mh': 'Maharashtra',
      'karnataka': 'Karnataka',
      'ka': 'Karnataka',
      'tamil nadu': 'Tamil Nadu',
      'tn': 'Tamil Nadu',
      'andra pradesh': 'Andhra Pradesh',
      'ap': 'Andhra Pradesh',
      'telangana': 'Telangana',
      'ts': 'Telangana',
      // Add more mappings as needed
    };

    // Standard crop names
    this.cropMappings = {
      'rice': 'Rice',
      'paddy': 'Rice',
      'wheat': 'Wheat',
      'sugarcane': 'Sugarcane',
      'sugar cane': 'Sugarcane',
      'cotton': 'Cotton',
      'maize': 'Maize',
      'corn': 'Maize',
      // Add more mappings as needed
    };

    // Standard units
    this.unitMappings = {
      'hectares': 'hectares',
      'hectare': 'hectares',
      'ha': 'hectares',
      'tonnes': 'tonnes',
      'tonne': 'tonnes',
      'tons': 'tonnes',
      'kg/ha': 'kg/hectare',
      'kg/hectare': 'kg/hectare',
      'mm': 'mm',
      'millimeter': 'mm',
      'millimeters': 'mm',
      'celsius': '°C',
      'c': '°C',
      'degree celsius': '°C'
    };
  }

  /**
   * Normalize state name
   * @param {string} state - State name to normalize
   * @returns {string} - Normalized state name
   */
  normalizeState(state) {
    if (!state) return null;
    
    const lowerState = state.toLowerCase().trim();
    return this.stateMappings[lowerState] || 
           state.split(' ')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                .join(' ');
  }

  /**
   * Normalize district name
   * @param {string} district - District name to normalize
   * @returns {string} - Normalized district name
   */
  normalizeDistrict(district) {
    if (!district) return null;
    
    // Simple capitalization for now
    return district.split(' ')
                  .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                  .join(' ');
  }

  /**
   * Normalize crop name
   * @param {string} crop - Crop name to normalize
   * @returns {string} - Normalized crop name
   */
  normalizeCrop(crop) {
    if (!crop) return null;
    
    const lowerCrop = crop.toLowerCase().trim();
    return this.cropMappings[lowerCrop] || 
           crop.split(' ')
               .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
               .join(' ');
  }

  /**
   * Normalize unit
   * @param {string} unit - Unit to normalize
   * @returns {string} - Normalized unit
   */
  normalizeUnit(unit) {
    if (!unit) return null;
    
    const lowerUnit = unit.toLowerCase().trim();
    return this.unitMappings[lowerUnit] || unit.toLowerCase();
  }

  /**
   * Normalize date format
   * @param {string} date - Date string to normalize
   * @returns {string} - Normalized date in YYYY-MM-DD format
   */
  normalizeDate(date) {
    if (!date) return null;
    
    // Try to parse different date formats
    // This is a simplified version - in production, you might want to use a library like moment.js
    const dateObj = new Date(date);
    if (isNaN(dateObj.getTime())) {
      return null;
    }
    
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  }

  /**
   * Normalize numeric values
   * @param {string|number} value - Value to normalize
   * @returns {number} - Normalized numeric value
   */
  normalizeNumber(value) {
    if (value === null || value === undefined) return null;
    
    // Remove commas and convert to number
    const cleanValue = String(value).replace(/,/g, '');
    const num = parseFloat(cleanValue);
    
    return isNaN(num) ? null : num;
  }

  /**
   * Normalize agriculture data record
   * @param {object} record - Agriculture data record
   * @returns {object} - Normalized agriculture data record
   */
  normalizeAgricultureRecord(record) {
    if (!record) return null;
    
    return {
      state: this.normalizeState(record.state),
      district: this.normalizeDistrict(record.district),
      crop: this.normalizeCrop(record.crop),
      year: this.normalizeNumber(record.year),
      season: record.season,
      area: this.normalizeNumber(record.area),
      area_unit: this.normalizeUnit(record.area_unit || 'hectares'),
      production: this.normalizeNumber(record.production),
      production_unit: this.normalizeUnit(record.production_unit || 'tonnes'),
      yield: this.normalizeNumber(record.yield),
      yield_unit: this.normalizeUnit(record.yield_unit || 'kg/hectare'),
      source: record.source,
      // Add any other fields as needed
    };
  }

  /**
   * Normalize climate data record
   * @param {object} record - Climate data record
   * @returns {object} - Normalized climate data record
   */
  normalizeClimateRecord(record) {
    if (!record) return null;
    
    return {
      state: this.normalizeState(record.state),
      district: this.normalizeDistrict(record.district),
      year: this.normalizeNumber(record.year),
      month: record.month,
      date: this.normalizeDate(record.date),
      rainfall: this.normalizeNumber(record.rainfall),
      rainfall_unit: this.normalizeUnit(record.rainfall_unit || 'mm'),
      max_temp: this.normalizeNumber(record.max_temp),
      min_temp: this.normalizeNumber(record.min_temp),
      mean_temp: this.normalizeNumber(record.mean_temp),
      temp_unit: this.normalizeUnit(record.temp_unit || '°C'),
      humidity: this.normalizeNumber(record.humidity),
      humidity_unit: record.humidity_unit || '%',
      source: record.source,
      // Add any other fields as needed
    };
  }

  /**
   * Normalize and combine agriculture and climate records
   * @param {Array} agricultureRecords - Agriculture data records
   * @param {Array} climateRecords - Climate data records
   * @returns {Array} - Combined normalized records
   */
  normalizeCombinedRecords(agricultureRecords, climateRecords) {
    // This is a simplified implementation
    // In a real system, you would join records based on spatial and temporal proximity
    
    const normalizedAgri = agricultureRecords.map(record => this.normalizeAgricultureRecord(record));
    const normalizedClimate = climateRecords.map(record => this.normalizeClimateRecord(record));
    
    // For prototype, we'll just return both sets of data
    return {
      agriculture: normalizedAgri,
      climate: normalizedClimate
    };
  }

  /**
   * Create a unified geographic identifier
   * @param {string} state - State name
   * @param {string} district - District name
   * @returns {string} - Unified geographic identifier
   */
  createGeoIdentifier(state, district = null) {
    const normalizedState = this.normalizeState(state);
    const normalizedDistrict = this.normalizeDistrict(district);
    
    if (normalizedDistrict) {
      return `${normalizedState}__${normalizedDistrict}`;
    }
    return normalizedState;
  }

  /**
   * Parse and normalize a geographic identifier
   * @param {string} identifier - Geographic identifier
   * @returns {object} - Parsed state and district
   */
  parseGeoIdentifier(identifier) {
    if (!identifier) return { state: null, district: null };
    
    const parts = identifier.split('__');
    return {
      state: parts[0],
      district: parts[1] || null
    };
  }
}

module.exports = DataNormalizer;