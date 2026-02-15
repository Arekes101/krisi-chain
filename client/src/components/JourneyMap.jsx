import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default markers
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom icons for different stages
const createCustomIcon = (emoji, color) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      background-color: ${color};
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      border: 3px solid white;
      box-shadow: 0 2px 5px rgba(0,0,0,0.3);
    ">${emoji}</div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20]
  });
};

const icons = {
  farmer: createCustomIcon('🌾', '#059669'),
  trader: createCustomIcon('🚛', '#3b82f6'),
  retailer: createCustomIcon('🏪', '#8b5cf6'),
  consumer: createCustomIcon('👤', '#f59e0b')
};

const JourneyMap = ({ batchData }) => {
  if (!batchData || !batchData.batch) return null;

  const { batch, transactions } = batchData;
  
  // Build journey points
  const journeyPoints = [];
  
  // Start - Farm
  if (batch.farmCoordinates) {
    journeyPoints.push({
      position: [batch.farmCoordinates.latitude, batch.farmCoordinates.longitude],
      type: 'farmer',
      title: '🌾 Farm Origin',
      name: batch.farmerId?.name || 'Farmer',
      location: batch.farmLocation,
      date: new Date(batch.harvestDate).toLocaleDateString(),
      details: `Crop: ${batch.cropType}<br/>Quantity: ${batch.quantity} kg`
    });
  }
  
  // Middle - Transactions
  transactions.forEach((tx, index) => {
    if (tx.coordinates) {
      journeyPoints.push({
        position: [tx.coordinates.latitude, tx.coordinates.longitude],
        type: 'trader',
        title: `🚛 Transaction ${index + 1}`,
        name: tx.buyerId?.name || 'Trader',
        location: tx.location,
        date: new Date(tx.timestamp).toLocaleDateString(),
        details: `Price: ₹${tx.price}<br/>Sold by: ${tx.sellerId?.name}`
      });
    }
  });
  
  // End - Current Location (Retailer)
  if (batch.currentOwner && transactions.length > 0) {
    const lastTx = transactions[transactions.length - 1];
    if (lastTx.coordinates) {
      journeyPoints.push({
        position: [lastTx.coordinates.latitude, lastTx.coordinates.longitude],
        type: 'retailer',
        title: '🏪 Current Location',
        name: batch.currentOwner.name,
        location: lastTx.location,
        date: 'Current',
        details: `Role: ${batch.currentOwner.role}<br/>Status: Available for Purchase`
      });
    }
  }
  
  // If no coordinates available, show default view
  if (journeyPoints.length === 0) {
    return (
      <div style={{ 
        padding: '2rem', 
        textAlign: 'center', 
        backgroundColor: '#f3f4f6',
        borderRadius: '0.5rem'
      }}>
        <p style={{ color: '#6b7280' }}>🗺️ Location data not available for this batch</p>
      </div>
    );
  }
  
  // Calculate center of map
  const center = journeyPoints.length > 0 
    ? journeyPoints[Math.floor(journeyPoints.length / 2)].position
    : [20.5937, 78.9629]; // Center of India
  
  // Create path coordinates
  const pathCoordinates = journeyPoints.map(point => point.position);
  
  // Calculate total distance
  let totalDistance = 0;
  for (let i = 1; i < journeyPoints.length; i++) {
    const prev = journeyPoints[i - 1].position;
    const curr = journeyPoints[i].position;
    // Simple distance calculation (not accurate for real world, but good for demo)
    const R = 6371;
    const dLat = (curr[0] - prev[0]) * Math.PI / 180;
    const dLon = (curr[1] - prev[1]) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(prev[0] * Math.PI / 180) * Math.cos(curr[0] * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    totalDistance += R * c;
  }

  return (
    <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', color: '#111827' }}>
          🗺️ Journey Map
        </h3>
        {totalDistance > 0 && (
          <span style={{ 
            backgroundColor: '#dbeafe', 
            color: '#1e40af', 
            padding: '0.25rem 0.75rem', 
            borderRadius: '9999px',
            fontSize: '0.875rem',
            fontWeight: '600'
          }}>
            Total Distance: {totalDistance.toFixed(1)} km
          </span>
        )}
      </div>
      
      <div style={{ 
        height: '400px', 
        width: '100%', 
        borderRadius: '0.5rem',
        overflow: 'hidden',
        border: '1px solid #e5e7eb'
      }}>
        <MapContainer
          center={center}
          zoom={6}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {/* Draw path line */}
          {pathCoordinates.length > 1 && (
            <Polyline
              positions={pathCoordinates}
              color="#059669"
              weight={4}
              opacity={0.7}
              dashArray="10, 10"
            />
          )}
          
          {/* Markers for each point */}
          {journeyPoints.map((point, index) => (
            <Marker
              key={index}
              position={point.position}
              icon={icons[point.type] || icons.trader}
            >
              <Popup>
                <div style={{ textAlign: 'center', minWidth: '200px' }}>
                  <h4 style={{ fontWeight: 'bold', marginBottom: '0.5rem', color: '#111827' }}>
                    {point.title}
                  </h4>
                  <p style={{ fontWeight: '600', color: '#059669', marginBottom: '0.25rem' }}>
                    {point.name}
                  </p>
                  <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                    📍 {point.location}
                  </p>
                  <p style={{ color: '#6b7280', fontSize: '0.75rem', marginBottom: '0.5rem' }}>
                    📅 {point.date}
                  </p>
                  <div 
                    style={{ 
                      backgroundColor: '#f3f4f6', 
                      padding: '0.5rem', 
                      borderRadius: '0.25rem',
                      fontSize: '0.875rem'
                    }}
                    dangerouslySetInnerHTML={{ __html: point.details }}
                  />
                  {index === 0 && (
                    <span style={{ 
                      display: 'inline-block',
                      marginTop: '0.5rem',
                      backgroundColor: '#d1fae5',
                      color: '#065f46',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '0.25rem',
                      fontSize: '0.75rem',
                      fontWeight: '600'
                    }}>
                      🌾 Origin
                    </span>
                  )}
                  {index === journeyPoints.length - 1 && (
                    <span style={{ 
                      display: 'inline-block',
                      marginTop: '0.5rem',
                      backgroundColor: '#ede9fe',
                      color: '#5b21b6',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '0.25rem',
                      fontSize: '0.75rem',
                      fontWeight: '600'
                    }}>
                      📍 Current
                    </span>
                  )}
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      
      {/* Journey Timeline below map */}
      <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#f9fafb', borderRadius: '0.5rem' }}>
        <h4 style={{ fontWeight: '600', marginBottom: '0.75rem', color: '#374151', fontSize: '0.875rem' }}>
          Journey Timeline
        </h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {journeyPoints.map((point, index) => (
            <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ 
                width: '32px', 
                height: '32px', 
                borderRadius: '50%', 
                backgroundColor: 
                  point.type === 'farmer' ? '#d1fae5' : 
                  point.type === 'retailer' ? '#ede9fe' : '#dbeafe',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.875rem',
                flexShrink: 0
              }}>
                {point.type === 'farmer' ? '🌾' : point.type === 'retailer' ? '🏪' : '🚛'}
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: '500', fontSize: '0.875rem', color: '#111827' }}>
                  {point.name}
                </p>
                <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                  {point.location}
                </p>
              </div>
              <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                {point.date}
              </span>
              {index < journeyPoints.length - 1 && (
                <span style={{ 
                  fontSize: '0.75rem', 
                  color: '#059669',
                  fontWeight: '600'
                }}>
                  ↓
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default JourneyMap;
