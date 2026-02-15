import React from 'react';
import { useNavigate } from 'react-router-dom';

const ScanPage = () => {
  const navigate = useNavigate();

  const startScanning = () => {
    navigate('/consumer');
  };

  return (
    <div style={{ maxWidth: '600px', margin: '2rem auto', padding: '0 1rem' }}>
      <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#111827', marginBottom: '1rem' }}>
          Scan Produce QR Code
        </h1>
        <p style={{ color: '#6b7280', marginBottom: '2rem' }}>
          Point your camera at the QR code on the produce packaging to view its complete journey from farm to store.
        </p>
        
        <button
          onClick={startScanning}
          className="btn-primary"
          style={{ fontSize: '1.125rem', padding: '1rem 2rem' }}
        >
          Open Scanner
        </button>

        <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid #e5e7eb' }}>
          <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
            Don't have a QR code to scan?
          </p>
          <button
            onClick={() => navigate('/consumer')}
            style={{ color: '#059669', fontWeight: '600', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            Enter batch ID manually →
          </button>
        </div>
      </div>

      <div style={{ marginTop: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem' }}>
        <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🔒</div>
          <h3 style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>Secure</h3>
          <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>Blockchain verified data</p>
        </div>
        <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>⚡</div>
          <h3 style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>Instant</h3>
          <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>Real-time verification</p>
        </div>
        <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📊</div>
          <h3 style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>Transparent</h3>
          <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>Full price history</p>
        </div>
      </div>
    </div>
  );
};

export default ScanPage;
