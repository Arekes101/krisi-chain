import React, { useState, useEffect } from 'react';

/**
 * LocationCapture Component - Automatic location capture for transactions
 * 
 * Features:
 * - Automatic browser geolocation
 * - Fallback to IP-based location
 * - Manual override option
 * - Real-time location status
 */

const LocationCapture = ({ 
  onLocationChange, 
  initialLocation = null,
  required = true,
  autoCapture = true,
  className = ""
}) => {
  const [location, setLocation] = useState(initialLocation);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [manualLocation, setManualLocation] = useState('');
  const [showManualInput, setShowManualInput] = useState(false);
  const [accuracy, setAccuracy] = useState(null);

  // Initialize location if not provided
  useEffect(() => {
    if (autoCapture && !initialLocation) {
      captureLocation();
    }
  }, [autoCapture, initialLocation]);

  // Notify parent of location changes
  useEffect(() => {
    if (onLocationChange) {
      onLocationChange(location);
    }
  }, [location, onLocationChange]);

  const captureLocation = async () => {
    setLoading(true);
    setError('');
    
    try {
      if (typeof window !== 'undefined' && navigator.geolocation) {
        // Try browser geolocation first
        const browserLocation = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              resolve({
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: position.coords.accuracy,
                method: 'browser',
                timestamp: new Date().toISOString()
              });
            },
            (err) => {
              reject(err);
            },
            {
              enableHighAccuracy: true,
              timeout: 10000,
              maximumAge: 300000
            }
          );
        });
        
        // Validate Indian coordinates
        if (validateIndianCoordinates(browserLocation)) {
          setLocation({
            latitude: browserLocation.latitude,
            longitude: browserLocation.longitude,
            accuracy: browserLocation.accuracy,
            method: 'browser',
            timestamp: browserLocation.timestamp
          });
          setAccuracy(browserLocation.accuracy);
          return;
        }
      }
      
      // Fallback to IP-based location simulation
      const ipLocation = await getIPLocation();
      setLocation(ipLocation);
      setAccuracy(ipLocation.accuracy || 50000);
      
    } catch (err) {
      console.error('Location capture error:', err);
      setError('Unable to get your location. Please enter manually.');
      
      // Show manual input option
      if (!showManualInput) {
        setShowManualInput(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const getIPLocation = async () => {
    // For demo purposes, simulate IP-based location
    // In production, use actual IP geocoding service
    const demoLocations = [
      { lat: 13.0827, lng: 80.2707, city: 'Chennai' },     // South India
      { lat: 28.6139, lng: 77.2090, city: 'Delhi' },      // North India
      { lat: 19.0760, lng: 72.8777, city: 'Mumbai' },      // West India
      { lat: 22.5726, lng: 88.3639, city: 'Kolkata' }    // East India
    ];
    
    const randomLocation = demoLocations[Math.floor(Math.random() * demoLocations.length)];
    
    return {
      latitude: randomLocation.lat,
      longitude: randomLocation.lng,
      accuracy: 50000, // IP location is less accurate
      method: 'ip',
      timestamp: new Date().toISOString(),
      city: randomLocation.city
    };
  };

  const handleManualLocation = () => {
    if (manualLocation.trim()) {
      // Simulate coordinates for demo
      const coordinates = simulateCoordinates(manualLocation);
      setLocation({
        ...coordinates,
        method: 'manual',
        timestamp: new Date().toISOString(),
        manualInput: manualLocation
      });
      setAccuracy(1000); // Assume manual input has good accuracy
      setShowManualInput(false);
      setManualLocation('');
    }
  };

  const simulateCoordinates = (locationName) => {
    // Simple simulation - in production, use actual geocoding API
    const locations = {
      'delhi': { lat: 28.6139, lng: 77.2090 },
      'mumbai': { lat: 19.0760, lng: 72.8777 },
      'bangalore': { lat: 12.9716, lng: 77.5946 },
      'chennai': { lat: 13.0827, lng: 80.2707 },
      'kolkata': { lat: 22.5726, lng: 88.3639 },
      'hyderabad': { lat: 17.3850, lng: 78.4867 },
      'pune': { lat: 18.5204, lng: 73.8567 },
      'default': { lat: 20.5937, lng: 78.9629 }
    };
    
    const normalized = locationName.toLowerCase();
    for (const [key, coords] of Object.entries(locations)) {
      if (normalized.includes(key)) {
        return coords;
      }
    }
    
    return locations.default;
  };

  const validateIndianCoordinates = (coords) => {
    const { latitude, longitude } = coords;
    
    // India's approximate bounds
    const latMin = 8.4;
    const latMax = 37.6;
    const lngMin = 68.7;
    const lngMax = 97.25;
    
    return latitude >= latMin && latitude <= latMax &&
           longitude >= lngMin && longitude <= lngMax;
  };

  const getAccuracyColor = (accuracy) => {
    if (!accuracy) return '#6b7280';
    if (accuracy <= 100) return '#059669'; // Excellent
    if (accuracy <= 1000) return '#3b82f6'; // Good
    if (accuracy <= 5000) return '#f59e0b'; // Fair
    return '#dc2626'; // Poor
  };

  const getAccuracyText = (accuracy) => {
    if (!accuracy) return 'Unknown accuracy';
    if (accuracy <= 100) return 'Excellent (≤100m)';
    if (accuracy <= 1000) return 'Good (≤1km)';
    if (accuracy <= 5000) return 'Fair (≤5km)';
    return 'Poor (>5km)';
  };

  const formatLocationDisplay = () => {
    if (!location) return 'No location captured';
    
    if (location.manualInput) {
      return location.manualInput;
    }
    
    if (location.city) {
      return `${location.city}, India`;
    }
    
    return `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;
  };

  return (
    <div className={`location-capture ${className}`}>
      <div style={{ marginBottom: '1rem' }}>
        <label 
          style={{ 
            display: 'block', 
            marginBottom: '0.5rem', 
            fontWeight: '600',
            color: location ? '#111827' : '#6b7280'
          }}
        >
          📍 Transaction Location
          {required && <span style={{ color: '#dc2626' }}> *</span>}
        </label>
        
        {loading ? (
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#f3f4f6', 
            borderRadius: '0.5rem',
            textAlign: 'center',
            color: '#6b7280'
          }}>
            🔄 Capturing your location...
          </div>
        ) : error ? (
          <div style={{ 
            padding: '1rem', 
            backgroundColor: '#fef2f2', 
            border: '1px solid #fecaca',
            borderRadius: '0.5rem',
            color: '#dc2626'
          }}>
            {error}
            <button 
              onClick={() => setShowManualInput(true)}
              className="btn-secondary"
              style={{ 
                marginTop: '0.5rem',
                fontSize: '0.875rem',
                padding: '0.25rem 0.75rem'
              }}
            >
              Enter Location Manually
            </button>
          </div>
        ) : location ? (
          <div>
            <div style={{
              padding: '1rem',
              backgroundColor: '#d1fae5',
              border: '1px solid #a7f3d0',
              borderRadius: '0.5rem',
              marginBottom: '0.5rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <span style={{ fontSize: '1.25rem' }}>📍</span>
                <span style={{ fontWeight: '600' }}>{formatLocationDisplay()}</span>
                <span style={{ 
                  backgroundColor: '#059669',
                  color: 'white',
                  padding: '0.125rem 0.5rem',
                  borderRadius: '9999px',
                  fontSize: '0.75rem'
                }}>
                  {location.method === 'browser' ? '🌐 Browser' : 
                   location.method === 'ip' ? '🌐 IP' : '🖱️ Manual'}
                </span>
              </div>
              {accuracy && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: '#6b7280' }}>
                  <span style={{ 
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: getAccuracyColor(accuracy)
                  }}></span>
                  {getAccuracyText(accuracy)}
                </div>
              )}
            </div>
            
            {!showManualInput && (
              <button
                type="button"
                onClick={() => setShowManualInput(true)}
                className="btn-secondary"
                style={{ 
                  fontSize: '0.875rem',
                  padding: '0.25rem 0.75rem'
                }}
              >
                🔄 Change Location
              </button>
            )}
          </div>
        ) : (
          <div>
            <button
              type="button"
              onClick={captureLocation}
              disabled={loading}
              className="btn-primary"
            >
              📍 Capture Current Location
            </button>
            
            {autoCapture && (
              <div style={{ 
                marginTop: '0.5rem', 
                fontSize: '0.875rem', 
                color: '#6b7280' 
              }}>
                We'll automatically get your location for accurate tracking
              </div>
            )}
          </div>
        )}
        
        {showManualInput && (
          <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#f9fafb', borderRadius: '0.5rem' }}>
            <div style={{ marginBottom: '0.5rem', fontWeight: '600' }}>
              📍 Enter Location Manually
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <input
                type="text"
                value={manualLocation}
                onChange={(e) => setManualLocation(e.target.value)}
                placeholder="e.g., Delhi, Bangalore, Chennai"
                className="input"
                style={{ flex: 1 }}
              />
              <button
                onClick={handleManualLocation}
                className="btn-primary"
                disabled={!manualLocation.trim()}
              >
                Set
              </button>
            </div>
            <button
              onClick={() => setShowManualInput(false)}
              className="btn-secondary"
              style={{ fontSize: '0.875rem' }}
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LocationCapture;