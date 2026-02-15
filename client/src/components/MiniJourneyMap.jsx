import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

const createCustomIcon = (emoji, color) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      background-color: ${color};
      width: 32px;
      height: 32px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      border: 2px solid white;
      box-shadow: 0 2px 5px rgba(0,0,0,0.3);
    ">${emoji}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });
};

const icons = {
  farmer: createCustomIcon('🌾', '#059669'),
  trader: createCustomIcon('🚛', '#3b82f6'),
  retailer: createCustomIcon('🏪', '#8b5cf6')
};

const MiniJourneyMap = ({ transactions, farmCoordinates, farmLocation }) => {
  const journeyPoints = [];
  
  if (farmCoordinates) {
    journeyPoints.push({
      position: [farmCoordinates.latitude, farmCoordinates.longitude],
      type: 'farmer',
      title: '🌾 Farm Origin',
      location: farmLocation || 'Farm',
      date: 'Start'
    });
  }
  
  transactions.forEach((tx, index) => {
    if (tx.coordinates) {
      journeyPoints.push({
        position: [tx.coordinates.latitude, tx.coordinates.longitude],
        type: 'trader',
        title: `🚛 Transaction ${index + 1}`,
        location: tx.location,
        date: new Date(tx.timestamp).toLocaleDateString()
      });
    }
  });
  
  if (journeyPoints.length === 0) {
    return null;
  }
  
  const center = journeyPoints[Math.floor(journeyPoints.length / 2)].position;
  const pathCoordinates = journeyPoints.map(point => point.position);
  
  return (
    <div style={{ height: '300px', width: '100%', borderRadius: '0.5rem', overflow: 'hidden', marginTop: '1rem' }}>
      <MapContainer
        center={center}
        zoom={journeyPoints.length > 1 ? 6 : 10}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {pathCoordinates.length > 1 && (
          <Polyline
            positions={pathCoordinates}
            color="#059669"
            weight={3}
            opacity={0.6}
            dashArray="5, 10"
          />
        )}
        
        {journeyPoints.map((point, index) => (
          <Marker
            key={index}
            position={point.position}
            icon={icons[point.type] || icons.trader}
          >
            <Popup>
              <div style={{ textAlign: 'center', minWidth: '150px' }}>
                <h4 style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>
                  {point.title}
                </h4>
                <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  📍 {point.location}
                </p>
                <p style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                  📅 {point.date}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MiniJourneyMap;