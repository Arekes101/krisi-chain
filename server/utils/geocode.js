/**
 * Geocoding Utility - Converts location names to coordinates
 * In production, use Google Maps API, Mapbox, or OpenStreetMap API
 * For demo, using approximate coordinates for common Indian locations
 */

// Approximate coordinates for demo purposes
const locationCoordinates = {
  // Tamil Nadu
  'salem': { lat: 11.6643, lng: 78.1460 },
  'salem, tamil nadu': { lat: 11.6643, lng: 78.1460 },
  'chennai': { lat: 13.0827, lng: 80.2707 },
  'chennai, tamil nadu': { lat: 13.0827, lng: 80.2707 },
  'coimbatore': { lat: 11.0168, lng: 76.9558 },
  'madurai': { lat: 9.9252, lng: 78.1198 },
  
  // Karnataka
  'bangalore': { lat: 12.9716, lng: 77.5946 },
  'bangalore, karnataka': { lat: 12.9716, lng: 77.5946 },
  'bengaluru': { lat: 12.9716, lng: 77.5946 },
  'mysore': { lat: 12.2958, lng: 76.6394 },
  
  // Maharashtra
  'mumbai': { lat: 19.0760, lng: 72.8777 },
  'mumbai, maharashtra': { lat: 19.0760, lng: 72.8777 },
  'pune': { lat: 18.5204, lng: 73.8567 },
  
  // Delhi
  'delhi': { lat: 28.6139, lng: 77.2090 },
  'new delhi': { lat: 28.6139, lng: 77.2090 },
  
  // Gujarat
  'ahmedabad': { lat: 23.0225, lng: 72.5714 },
  'surat': { lat: 21.1702, lng: 72.8311 },
  
  // West Bengal
  'kolkata': { lat: 22.5726, lng: 88.3639 },
  
  // Telangana
  'hyderabad': { lat: 17.3850, lng: 78.4867 },
  
  // Kerala
  'kochi': { lat: 9.9312, lng: 76.2673 },
  'kerala': { lat: 10.8505, lng: 76.2711 },
  
  // Andhra Pradesh
  'vijayawada': { lat: 16.5062, lng: 80.6480 },
  'visakhapatnam': { lat: 17.6868, lng: 83.2185 },
  
  // Default (center of India)
  'default': { lat: 20.5937, lng: 78.9629 }
};

/**
 * Get coordinates from location string
 * @param {string} location - Location name
 * @returns {Object} { latitude, longitude }
 */
const getCoordinates = (location) => {
  if (!location) return locationCoordinates.default;
  
  const normalizedLocation = location.toLowerCase().trim();
  
  // Check for exact match
  if (locationCoordinates[normalizedLocation]) {
    return {
      latitude: locationCoordinates[normalizedLocation].lat,
      longitude: locationCoordinates[normalizedLocation].lng
    };
  }
  
  // Check for partial match
  for (const [key, coords] of Object.entries(locationCoordinates)) {
    if (normalizedLocation.includes(key) || key.includes(normalizedLocation)) {
      return {
        latitude: coords.lat,
        longitude: coords.lng
      };
    }
  }
  
  // Generate pseudo-random coordinates near center of India
  // This ensures each location gets unique coordinates for demo
  const hash = normalizedLocation.split('').reduce((acc, char) => {
    return acc + char.charCodeAt(0);
  }, 0);
  
  const latOffset = (hash % 100 - 50) / 10; // -5 to +5 degrees
  const lngOffset = ((hash * 2) % 100 - 50) / 10; // -5 to +5 degrees
  
  return {
    latitude: 20.5937 + latOffset,
    longitude: 78.9629 + lngOffset
  };
};

/**
 * Calculate distance between two coordinates (Haversine formula)
 * @param {Object} coord1 - { latitude, longitude }
 * @param {Object} coord2 - { latitude, longitude }
 * @returns {number} Distance in kilometers
 */
const calculateDistance = (coord1, coord2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (coord2.latitude - coord1.latitude) * Math.PI / 180;
  const dLon = (coord2.longitude - coord1.longitude) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(coord1.latitude * Math.PI / 180) * Math.cos(coord2.latitude * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

module.exports = {
  getCoordinates,
  calculateDistance
};
