import { getCoordinates } from './geocode';

/**
 * Enhanced Geolocation Service with automatic location capture
 */

/**
 * Get current browser location
 * @returns {Promise<Object>} { latitude, longitude, accuracy }
 */
const getCurrentLocation = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        });
      },
      (error) => {
        reject(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    );
  });
};

/**
 * Get location from IP address (fallback)
 * @returns {Promise<Object>} { latitude, longitude, city, country }
 */
const getLocationFromIP = async () => {
  try {
    const response = await fetch('https://ipapi.co/json/');
    const data = await response.json();
    
    return {
      latitude: data.latitude,
      longitude: data.longitude,
      city: data.city,
      country: data.country_name,
      accuracy: 50000 // IP location is less accurate
    };
  } catch (error) {
    console.error('Error getting location from IP:', error);
    // Return approximate center of India as fallback
    return {
      latitude: 20.5937,
      longitude: 78.9629,
      accuracy: 1000000
    };
  }
};

/**
 * Get location with automatic browser capture as primary, IP as fallback
 * @returns {Promise<Object>} Enhanced location data
 */
const getAutoLocation = async () => {
  try {
    // Try to get browser location first
    const browserLocation = await getCurrentLocation();
    
    // If accuracy is good (within 1000m), use it
    if (browserLocation.accuracy <= 1000) {
      return {
        ...browserLocation,
        method: 'browser',
        timestamp: new Date().toISOString()
      };
    }
    
    // Fallback to IP location
    const ipLocation = await getLocationFromIP();
    return {
      ...ipLocation,
      method: 'ip',
      timestamp: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Browser geolocation failed, falling back to IP:', error);
    
    // Fallback to IP location
    const ipLocation = await getLocationFromIP();
    return {
      ...ipLocation,
      method: 'ip',
      timestamp: new Date().toISOString()
    };
  }
};

/**
 * Format location data for display
 * @param {Object} location - Location data from getAutoLocation or getCoordinates
 * @returns {Object} Formatted location with display name
 */
const formatLocation = (location) => {
  if (!location) return null;
  
  // If we have city info from IP, use that as display name
  if (location.city) {
    return {
      ...location,
      displayName: `${location.city}, ${location.country || 'India'}`,
      formatted: `${location.city}, ${location.country || 'India'}`
    };
  }
  
  // Convert coordinates to approximate location name using geocode utility
  const coords = getCoordinatesFromCoords(location.latitude, location.longitude);
  return {
    ...location,
    displayName: coords.name || 'Unknown Location',
    formatted: `${coords.name || 'Unknown Location'} (${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)})`
  };
};

/**
 * Get approximate location name from coordinates
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @returns {Object} { name: string, distance: number }
 */
const getCoordinatesFromCoords = (lat, lng) => {
  // Simple distance calculation to known Indian cities
  const cities = [
    { name: 'Delhi', lat: 28.6139, lng: 77.2090 },
    { name: 'Mumbai', lat: 19.0760, lng: 72.8777 },
    { name: 'Bangalore', lat: 12.9716, lng: 77.5946 },
    { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
    { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
    { name: 'Hyderabad', lat: 17.3850, lng: 78.4867 },
    { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
    { name: 'Pune', lat: 18.5204, lng: 73.8567 },
    { name: 'Jaipur', lat: 26.9124, lng: 75.7873 }
  ];
  
  let closest = { name: 'Unknown Location', distance: Infinity };
  
  cities.forEach(city => {
    const distance = Math.sqrt(
      Math.pow(lat - city.lat, 2) + Math.pow(lng - city.lng, 2)
    );
    
    if (distance < closest.distance) {
      closest = { name: city.name, distance };
    }
  });
  
  return closest;
};

/**
 * Validate if coordinates are within reasonable bounds for India
 * @param {Object} coords - { latitude, longitude }
 * @returns {boolean}
 */
const validateIndianCoordinates = (coords) => {
  const { latitude, longitude } = coords;
  
  // India's approximate bounds
  const latMin = 8.4; // Southern tip (Kanyakumari)
  const latMax = 37.6; // Northern tip (Jammu & Kashmir)
  const lngMin = 68.7; // Western tip (Gujarat)
  const lngMax = 97.25; // Eastern tip (Arunachal Pradesh)
  
  return latitude >= latMin && latitude <= latMax &&
         longitude >= lngMin && longitude <= lngMax;
};

export {
  getCurrentLocation,
  getLocationFromIP,
  getAutoLocation,
  formatLocation,
  getCoordinatesFromCoords,
  validateIndianCoordinates
};