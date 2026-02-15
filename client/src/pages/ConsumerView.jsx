import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { batchAPI } from '../services/api';
import { Html5QrcodeScanner } from 'html5-qrcode';
import JourneyMap from '../components/JourneyMap';

const ConsumerView = () => {
  const { batchId: urlBatchId } = useParams();
  const [batchId, setBatchId] = useState(urlBatchId || '');
  const [batchData, setBatchData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const scannerRef = useRef(null);

  useEffect(() => {
    if (urlBatchId) {
      loadBatchData(urlBatchId);
    }
    // Cleanup scanner on unmount
    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(() => {});
      }
    };
  }, [urlBatchId]);

  const loadBatchData = async (id) => {
    setLoading(true);
    setError('');
    setShowScanner(false);

    try {
      const response = await batchAPI.getHistory(id);
      if (response.data.success) {
        setBatchData(response.data.data);
      }
    } catch (error) {
      console.error('Error loading batch:', error);
      setError('Batch not found or invalid ID');
    } finally {
      setLoading(false);
    }
  };

  const startScanning = () => {
    setShowScanner(true);
    setBatchData(null);
    setError('');
    
    // Wait for DOM to render the scanner container
    setTimeout(() => {
      try {
        // Clear any existing scanner
        if (scannerRef.current) {
          scannerRef.current.clear().catch(() => {});
        }
        
        const scanner = new Html5QrcodeScanner('qr-reader-container', {
          qrbox: { width: 250, height: 250 },
          fps: 5,
          aspectRatio: 1.0
        });

        scannerRef.current = scanner;

        scanner.render(
          (decodedText) => {
            // On successful scan
            scanner.clear().catch(() => {});
            scannerRef.current = null;
            const scannedBatchId = decodedText.split('/').pop();
            setBatchId(scannedBatchId);
            loadBatchData(scannedBatchId);
          },
          (error) => {
            // Silent error - scanning errors are normal
          }
        );
      } catch (err) {
        console.error('Scanner error:', err);
        setError('Camera access denied or not available. Please use manual entry.');
        setShowScanner(false);
      }
    }, 100);
  };

  const stopScanning = () => {
    if (scannerRef.current) {
      scannerRef.current.clear().catch(() => {});
      scannerRef.current = null;
    }
    setShowScanner(false);
  };

  const handleManualLookup = (e) => {
    e.preventDefault();
    if (batchId.trim()) {
      loadBatchData(batchId.trim());
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6', padding: '2rem 1rem' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827', marginBottom: '0.5rem' }}>
            🔍 Verify Your Produce
          </h1>
          <p style={{ color: '#6b7280' }}>
            Scan the QR code or enter batch ID to view the complete product journey
          </p>
        </div>

        {/* Scan or Manual Entry */}
        {!batchData && !loading && (
          <div className="card" style={{ padding: '2rem', maxWidth: '500px', margin: '0 auto' }}>
            {!showScanner ? (
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📷</div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem', color: '#111827' }}>Scan QR Code</h2>
                <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
                  Point your camera at the QR code on the product
                </p>
                <button onClick={startScanning} className="btn-primary" style={{ width: '100%' }}>
                  Start Scanning
                </button>

                <div style={{ marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid #e5e7eb' }}>
                  <p style={{ color: '#6b7280', marginBottom: '1rem' }}>Or enter batch ID manually:</p>
                  <form onSubmit={handleManualLookup} style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="text"
                      value={batchId}
                      onChange={(e) => setBatchId(e.target.value)}
                      placeholder="Enter batch ID (e.g., KRISHI1771067567597)"
                      className="input"
                      style={{ flex: 1 }}
                    />
                    <button type="submit" className="btn-primary">Lookup</button>
                  </form>
                </div>
              </div>
            ) : (
              <div>
                <div id="qr-reader-container" style={{ width: '100%', minHeight: '300px' }}></div>
                <button onClick={stopScanning} className="btn-secondary" style={{ width: '100%', marginTop: '1rem' }}>
                  Cancel Scanning
                </button>
              </div>
            )}
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="card" style={{ padding: '3rem', textAlign: 'center', maxWidth: '500px', margin: '0 auto' }}>
            <p style={{ color: '#6b7280' }}>Loading batch information...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="card" style={{ padding: '2rem', textAlign: 'center', maxWidth: '500px', margin: '0 auto' }}>
            <p style={{ color: '#dc2626', marginBottom: '1rem' }}>{error}</p>
            <button onClick={() => { setError(''); setBatchData(null); setBatchId(''); setShowScanner(false); }} className="btn-secondary">
              Try Again
            </button>
          </div>
        )}

        {/* Batch Details */}
        {batchData && (
          <div>
            {/* Product Header */}
            <div className="card" style={{ 
              padding: '1.5rem', 
              marginBottom: '1.5rem', 
              border: `2px solid ${batchData.isVerified ? '#059669' : '#dc2626'}`
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827' }}>
                    {batchData.batch.cropType}
                  </h2>
                  <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>Batch ID: {batchData.batch.batchId}</p>
                </div>
                <div style={{ 
                  textAlign: 'center', 
                  padding: '0.75rem 1rem', 
                  borderRadius: '0.5rem',
                  backgroundColor: batchData.isVerified ? '#d1fae5' : '#fee2e2'
                }}>
                  <div style={{ fontSize: '1.5rem' }}>{batchData.isVerified ? '✅' : '⚠️'}</div>
                  <p style={{ fontWeight: 'bold', fontSize: '0.875rem', color: batchData.isVerified ? '#065f46' : '#dc2626' }}>
                    {batchData.isVerified ? 'VERIFIED' : 'UNVERIFIED'}
                  </p>
                </div>
              </div>

              {/* Trust Indicators */}
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                {batchData.batch.organic && (
                  <span style={{ backgroundColor: '#d1fae5', color: '#065f46', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600' }}>
                    🌿 Organic
                  </span>
                )}
                {!batchData.batch.pesticideUsed && (
                  <span style={{ backgroundColor: '#dbeafe', color: '#1e40af', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600' }}>
                    🚫 No Pesticides
                  </span>
                )}
                {batchData.isVerified && (
                  <span style={{ backgroundColor: '#d1fae5', color: '#065f46', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600' }}>
                    ✅ Blockchain Verified
                  </span>
                )}
              </div>
            </div>

            {/* Journey Map */}
            <JourneyMap batchData={batchData} />

            {/* Timeline */}
            <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '1rem', color: '#111827' }}>
                Detailed Timeline
              </h3>

              {/* Origin */}
              <div style={{ 
                padding: '1rem', 
                marginBottom: '1rem', 
                backgroundColor: '#ecfdf5', 
                borderRadius: '0.5rem',
                borderLeft: '4px solid #059669'
              }}>
                <h4 style={{ fontWeight: 'bold', color: '#065f46', marginBottom: '0.5rem', fontSize: '0.875rem' }}>🌾 Harvested at Farm</h4>
                <p style={{ color: '#111827', fontSize: '0.875rem' }}><strong>Farmer:</strong> {batchData.batch.farmerId?.name}</p>
                <p style={{ color: '#6b7280', fontSize: '0.75rem' }}>{batchData.batch.farmLocation}</p>
                <p style={{ color: '#6b7280', fontSize: '0.75rem' }}>
                  {new Date(batchData.batch.harvestDate).toLocaleDateString()}
                </p>
                <p style={{ color: '#111827', marginTop: '0.5rem', fontSize: '0.875rem' }}>
                  <strong>Quantity:</strong> {batchData.batch.quantity} kg
                </p>
              </div>

              {/* Transactions */}
              {batchData.transactions.map((tx, index) => (
                <div key={tx._id} style={{ 
                  padding: '1rem', 
                  marginBottom: '1rem', 
                  backgroundColor: '#f9fafb', 
                  borderRadius: '0.5rem',
                  borderLeft: '4px solid #3b82f6'
                }}>
                  <h4 style={{ fontWeight: 'bold', color: '#1e40af', marginBottom: '0.5rem', fontSize: '0.875rem' }}>🚛 Transaction {index + 1}</h4>
                  <p style={{ color: '#6b7280', fontSize: '0.75rem' }}><strong>From:</strong> {tx.sellerId?.name} ({tx.sellerId?.role})</p>
                  <p style={{ color: '#6b7280', fontSize: '0.75rem' }}><strong>To:</strong> {tx.buyerId?.name} ({tx.buyerId?.role})</p>
                  <div style={{ display: 'flex', gap: '2rem', marginTop: '0.5rem' }}>
                    <span style={{ color: '#111827', fontSize: '0.875rem' }}><strong>Price:</strong> ₹{tx.price}</span>
                    <span style={{ color: '#111827', fontSize: '0.875rem' }}><strong>Qty:</strong> {tx.quantity} kg</span>
                  </div>
                  <p style={{ color: '#9ca3af', fontSize: '0.75rem', marginTop: '0.25rem' }}>{tx.location}</p>
                </div>
              ))}

              {/* Current Owner */}
              <div style={{ 
                padding: '1rem', 
                backgroundColor: '#eff6ff', 
                borderRadius: '0.5rem',
                borderLeft: '4px solid #8b5cf6'
              }}>
                <h4 style={{ fontWeight: 'bold', color: '#5b21b6', marginBottom: '0.5rem', fontSize: '0.875rem' }}>📍 Current Location</h4>
                <p style={{ color: '#111827', fontSize: '0.875rem' }}><strong>Owner:</strong> {batchData.batch.currentOwner?.name}</p>
                <p style={{ color: '#6b7280', fontSize: '0.75rem' }}>{batchData.batch.currentOwner?.role}</p>
              </div>
            </div>

            {/* Price Progression */}
            {batchData.priceProgression.length > 0 && (
              <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '1rem', color: '#111827' }}>
                  Price Transparency
                </h3>
                <div>
                  {batchData.priceProgression.map((stage, index) => (
                    <div key={index} style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      padding: '0.5rem 0',
                      borderBottom: index < batchData.priceProgression.length - 1 ? '1px solid #e5e7eb' : 'none'
                    }}>
                      <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>{stage.stage}</span>
                      <span style={{ fontWeight: 'bold', color: '#111827' }}>₹{stage.price}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Scan Another */}
            <div style={{ textAlign: 'center' }}>
              <button 
                onClick={() => { setBatchData(null); setBatchId(''); setShowScanner(false); stopScanning(); }} 
                className="btn-secondary"
              >
                Verify Another Product
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConsumerView;
