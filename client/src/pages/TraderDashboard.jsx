import React, { useState, useEffect, useRef } from 'react';
import { batchAPI, transactionAPI, userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Html5QrcodeScanner } from 'html5-qrcode';
import LocationCapture from '../components/LocationCapture';
import JourneyMap from '../components/JourneyMap';
import MiniJourneyMap from '../components/MiniJourneyMap';

const TraderDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('owned'); // owned, buy, requests
  const [scanning, setScanning] = useState(false);
  const [scannedBatch, setScannedBatch] = useState(null);
  const [loading, setLoading] = useState(false);
  const [traders, setTraders] = useState([]);
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualBatchId, setManualBatchId] = useState('');
  const [error, setError] = useState('');
  const [ownedBatches, setOwnedBatches] = useState([]);
  const [myRequests, setMyRequests] = useState([]); // Requests I made to buy
  const [pendingRequests, setPendingRequests] = useState([]); // Requests from buyers for my batches
  const scannerRef = useRef(null);
  const [formData, setFormData] = useState({
    buyerId: '',
    price: '',
    quantity: '',
    location: '',
    coordinates: null,
    transportType: 'truck',
    storageCondition: 'normal',
    qualityGrade: 3,
    buyerMessage: ''
  });
  const [transactionLocation, setTransactionLocation] = useState(null);
  const [showQRModal, setShowQRModal] = useState(null);

  useEffect(() => {
    if (user) {
      loadTraders();
      loadOwnedBatches();
      loadMyRequests();
      loadPendingRequests();
    }
  }, [user]);

  const loadOwnedBatches = async () => {
    try {
      const response = await batchAPI.getOwnedBatches(user.id);
      if (response.data.success) {
        setOwnedBatches(response.data.data);
      }
    } catch (error) {
      console.error('Error loading owned batches:', error);
    }
  };

  const loadMyRequests = async () => {
    try {
      const response = await transactionAPI.getBuyerRequests(user.id);
      if (response.data.success) {
        setMyRequests(response.data.data);
      }
    } catch (error) {
      console.error('Error loading my requests:', error);
    }
  };

  const loadPendingRequests = async () => {
    try {
      const response = await transactionAPI.getSellerRequests(user.id);
      if (response.data.success) {
        setPendingRequests(response.data.data);
      }
    } catch (error) {
      console.error('Error loading pending requests:', error);
    }
  };

  const loadTraders = async () => {
    try {
      const response = await userAPI.getByRole('trader');
      if (response.data.success) {
        // Include retailers too
        const tradersAndRetailers = response.data.data.filter(t => t._id !== user.id);
        const retailerResponse = await userAPI.getByRole('retailer');
        if (retailerResponse.data.success) {
          const allBuyers = [...tradersAndRetailers, ...retailerResponse.data.data.filter(r => r._id !== user.id)];
          setTraders(allBuyers);
        } else {
          setTraders(tradersAndRetailers);
        }
      }
    } catch (error) {
      console.error('Error loading traders:', error);
    }
  };

  const startScanning = () => {
    setScanning(true);
    setScannedBatch(null);
    setError('');
    
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert('Camera not supported. Please use manual entry.');
      setScanning(false);
      setShowManualInput(true);
      return;
    }
    
    setTimeout(() => {
      try {
        if (scannerRef.current) {
          scannerRef.current.clear().catch(() => {});
        }
        
        const scanner = new Html5QrcodeScanner('qr-reader-scanner', {
          qrbox: { width: 250, height: 250 },
          fps: 10,
          aspectRatio: 1.0
        });

        scannerRef.current = scanner;

        scanner.render(
          (decodedText) => {
            scanner.clear().catch(() => {});
            scannerRef.current = null;
            setScanning(false);
            handleScan(decodedText);
          },
          (errorMessage) => {}
        );
      } catch (err) {
        console.error('Scanner error:', err);
        setScanning(false);
        setShowManualInput(true);
      }
    }, 200);
  };

  const handleScan = async (qrData) => {
    try {
      let batchId = qrData;
      if (qrData.includes('/')) {
        batchId = qrData.split('/').pop();
      }
      
      const response = await batchAPI.getHistory(batchId);
      if (response.data.success) {
        const batchData = response.data.data;
        setScannedBatch(batchData);
        setFormData({
          ...formData,
          quantity: batchData.batch.quantity
        });
      }
    } catch (error) {
      console.error('Error fetching batch:', error);
      alert('❌ Invalid QR code or batch not found');
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (manualBatchId.trim()) {
      handleScan(manualBatchId.trim());
      setShowManualInput(false);
    }
  };

  const handleChange = (e) => {
    const value = e.target.type === 'number' ? Number(e.target.value) : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  // Create a transaction REQUEST (buyer wants to buy from seller)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const transactionData = {
        batchId: scannedBatch.batch.batchId,
        buyerId: user.id,
        price: Number(formData.price),
        quantity: Number(formData.quantity),
        location: formData.location,
        coordinates: transactionLocation,
        transportType: formData.transportType,
        storageCondition: formData.storageCondition,
        qualityGrade: Number(formData.qualityGrade),
        buyerMessage: formData.buyerMessage || `I want to buy ${formData.quantity}kg of ${scannedBatch.batch.cropType} at ₹${formData.price}`
      };

      const response = await transactionAPI.createRequest(transactionData);

      if (response.data.success) {
        alert('✅ Request sent! The seller will be notified. You will be updated when they accept.');
        setShowTransactionForm(false);
        loadMyRequests();
        setFormData({
          buyerId: '',
          price: '',
          quantity: '',
          location: '',
          transportType: 'truck',
          storageCondition: 'normal',
          qualityGrade: 3,
          buyerMessage: ''
        });
        setTransactionLocation(null);
        setScannedBatch(null);
      }
    } catch (error) {
      console.error('Error creating request:', error);
      const errorMsg = error.response?.data?.message || 'Failed to send request';
      alert('❌ Error: ' + errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Accept a buyer's request
  const handleAcceptRequest = async (request, message = '') => {
    setLoading(true);
    try {
      const response = await transactionAPI.respondToRequest({
        transactionId: request._id,
        sellerId: user.id,
        action: 'accept',
        sellerMessage: message || 'Your request has been accepted!'
      });

      if (response.data.success) {
        alert('✅ Request accepted! The transaction is complete.');
        loadPendingRequests();
        loadOwnedBatches();
      }
    } catch (error) {
      console.error('Error accepting request:', error);
      alert('❌ Error: ' + (error.response?.data?.message || 'Failed to accept request'));
    } finally {
      setLoading(false);
    }
  };

  // Reject a buyer's request
  const handleRejectRequest = async (request, message = '') => {
    setLoading(true);
    try {
      const response = await transactionAPI.respondToRequest({
        transactionId: request._id,
        sellerId: user.id,
        action: 'reject',
        sellerMessage: message || 'Request declined'
      });

      if (response.data.success) {
        alert('ℹ️ Request declined');
        loadPendingRequests();
      }
    } catch (error) {
      console.error('Error rejecting request:', error);
      alert('❌ Error: ' + (error.response?.data?.message || 'Failed to reject request'));
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <p>Please login to access the trader dashboard</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
      {/* Header */}
      <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb', padding: '1.5rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827' }}>Trader Dashboard</h1>
          <p style={{ color: '#6b7280' }}>Welcome back, <strong style={{ color: '#059669' }}>{user.name}</strong></p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', gap: '1rem', padding: '0 1rem' }}>
          <button
            onClick={() => setActiveTab('owned')}
            style={{
              padding: '1rem 1.5rem',
              borderBottom: activeTab === 'owned' ? '3px solid #059669' : '3px solid transparent',
              color: activeTab === 'owned' ? '#059669' : '#6b7280',
              fontWeight: activeTab === 'owned' ? 'bold' : 'normal',
              background: 'none',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            📦 My Batches ({ownedBatches.length})
          </button>
          <button
            onClick={() => setActiveTab('buy')}
            style={{
              padding: '1rem 1.5rem',
              borderBottom: activeTab === 'buy' ? '3px solid #059669' : '3px solid transparent',
              color: activeTab === 'buy' ? '#059669' : '#6b7280',
              fontWeight: activeTab === 'buy' ? 'bold' : 'normal',
              background: 'none',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            🛒 Buy Produce ({myRequests.length} pending)
          </button>
          <button
            onClick={() => setActiveTab('requests')}
            style={{
              padding: '1rem 1.5rem',
              borderBottom: activeTab === 'requests' ? '3px solid #059669' : '3px solid transparent',
              color: activeTab === 'requests' ? '#059669' : '#6b7280',
              fontWeight: activeTab === 'requests' ? 'bold' : 'normal',
              background: 'none',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            📋 Sell Requests {pendingRequests.length > 0 && <span style={{ backgroundColor: '#dc2626', color: 'white', padding: '0.125rem 0.5rem', borderRadius: '9999px', fontSize: '0.75rem' }}>{pendingRequests.length}</span>}
          </button>
        </div>
      </div>

      <div style={{ maxWidth: '1200px', margin: '2rem auto', padding: '0 1rem' }}>
        
        {/* MY BATCHES TAB */}
        {activeTab === 'owned' && (
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem' }}>📦 Batches I Own</h2>
            {ownedBatches.length === 0 ? (
              <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                <p style={{ color: '#6b7280' }}>You don't own any batches yet. Buy from farmers to get started!</p>
              </div>
            ) : (
              <div className="card">
                {ownedBatches.map((batch) => (
                  <div key={batch._id} style={{ padding: '1rem', borderBottom: '1px solid #e5e7eb' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <h3 style={{ fontWeight: 'bold' }}>{batch.cropType}</h3>
                        <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>ID: {batch.batchId}</p>
                        <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>Quantity: {batch.quantity} kg</p>
                        <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>Location: {batch.farmLocation}</p>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                        <span style={{ backgroundColor: '#d1fae5', color: '#065f46', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem' }}>
                          Active
                        </span>
                        <button 
                          onClick={() => setShowQRModal(batch)}
                          style={{
                            padding: '0.375rem 0.75rem',
                            backgroundColor: '#3b82f6',
                            color: 'white',
                            border: 'none',
                            borderRadius: '0.375rem',
                            fontSize: '0.75rem',
                            fontWeight: '600',
                            cursor: 'pointer'
                          }}
                        >
                          📱 Show QR
                        </button>
                      </div>
                    </div>
                    {batch.transactions && batch.transactions.length > 0 && (
                      <div style={{ marginTop: '1rem' }}>
                        <h4 style={{ fontSize: '0.875rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>🗺️ Journey</h4>
                        <MiniJourneyMap transactions={batch.transactions} farmCoordinates={batch.farmCoordinates} farmLocation={batch.farmLocation} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* BUY PRODUCE TAB */}
        {activeTab === 'buy' && (
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem' }}>🛒 Buy Produce</h2>
            
            {/* My Pending Requests */}
            {myRequests.length > 0 && (
              <div className="card" style={{ marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '1rem' }}>⏳ My Pending Requests</h3>
                {myRequests.map((req) => (
                  <div key={req._id} style={{ padding: '1rem', backgroundColor: '#fef3c7', borderRadius: '0.5rem', marginBottom: '0.5rem' }}>
                    <p style={{ fontWeight: 'bold' }}>{req.batchId?.cropType || 'Produce'}</p>
                    <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>Quantity: {req.quantity} kg | Price: ₹{req.price}</p>
                    <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>Status: <span style={{ color: '#f59e0b', fontWeight: 'bold' }}>Pending - Waiting for seller approval</span></p>
                  </div>
                ))}
              </div>
            )}

            {/* Scan to Buy */}
            {!scannedBatch && !showManualInput && (
              <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📷</div>
                <h3 style={{ marginBottom: '1rem' }}>Scan QR to Buy</h3>
                <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>Scan a farmer's batch QR to request to buy</p>
                <button onClick={startScanning} className="btn-primary">Start Scanning</button>
                <div style={{ marginTop: '1rem' }}>
                  <button onClick={() => setShowManualInput(true)} className="btn-secondary">Enter ID Manually</button>
                </div>
              </div>
            )}

            {/* Manual Input */}
            {showManualInput && !scannedBatch && (
              <div className="card" style={{ padding: '2rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>Enter Batch ID</h3>
                <form onSubmit={handleManualSubmit}>
                  <input
                    type="text"
                    value={manualBatchId}
                    onChange={(e) => setManualBatchId(e.target.value)}
                    placeholder="Enter batch ID"
                    className="input"
                    style={{ marginBottom: '1rem', width: '100%' }}
                  />
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button type="submit" className="btn-primary">Lookup</button>
                    <button type="button" onClick={() => setShowManualInput(false)} className="btn-secondary">Cancel</button>
                  </div>
                </form>
              </div>
            )}

            {/* Scanner */}
            {scanning && (
              <div className="card" style={{ padding: '1rem' }}>
                <div id="qr-reader-scanner" style={{ width: '100%' }}></div>
                <button onClick={() => setScanning(false)} className="btn-secondary" style={{ width: '100%', marginTop: '1rem' }}>Cancel</button>
              </div>
            )}

            {/* Batch Details & Request Form */}
            {scannedBatch && !showTransactionForm && (
              <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>Batch Details</h3>
                <div style={{ backgroundColor: '#f9fafb', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1rem' }}>
                  <p><strong>Crop:</strong> {scannedBatch.batch.cropType}</p>
                  <p><strong>Quantity:</strong> {scannedBatch.batch.quantity} kg</p>
                  <p><strong>Current Owner:</strong> {scannedBatch.batch.currentOwner?.name}</p>
                  <p><strong>Location:</strong> {scannedBatch.batch.farmLocation}</p>
                </div>
                <button onClick={() => setShowTransactionForm(true)} className="btn-primary" style={{ width: '100%' }}>
                  📤 Send Buy Request
                </button>
              </div>
            )}

            {/* Transaction Request Form */}
            {showTransactionForm && scannedBatch && (
              <div className="card" style={{ padding: '1.5rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>📤 Send Buy Request</h3>
                <p style={{ color: '#6b7280', marginBottom: '1rem', fontSize: '0.875rem' }}>
                  You're requesting to buy from <strong>{scannedBatch.batch.currentOwner?.name}</strong>
                </p>
                <form onSubmit={handleSubmit}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>Price (₹)</label>
                      <input type="number" name="price" value={formData.price} onChange={handleChange} className="input" placeholder="Enter price" required />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>Quantity (kg)</label>
                      <input type="number" name="quantity" value={formData.quantity} onChange={handleChange} className="input" placeholder="Enter quantity" required />
                    </div>
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>Transaction Location</label>
                    <LocationCapture
                      onLocationChange={(location) => {
                        setTransactionLocation(location);
                        if (location) {
                          setFormData(prev => ({ 
                            ...prev, 
                            location: location.manualInput || `${location.latitude?.toFixed(4)}, ${location.longitude?.toFixed(4)}`
                          }));
                        }
                      }}
                      initialLocation={transactionLocation}
                      required={true}
                      autoCapture={true}
                    />
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>Message (Optional)</label>
                    <textarea 
                      name="buyerMessage" 
                      value={formData.buyerMessage} 
                      onChange={handleChange}
                      className="input" 
                      placeholder="Add a message to the seller..."
                      rows={2}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button type="submit" disabled={loading} className="btn-primary" style={{ flex: 1 }}>
                      {loading ? 'Sending...' : '📤 Send Request'}
                    </button>
                    <button type="button" onClick={() => setShowTransactionForm(false)} className="btn-secondary">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* SELL REQUESTS TAB */}
        {activeTab === 'requests' && (
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem' }}>📋 Requests to Buy Your Batches</h2>
            
            {pendingRequests.length === 0 ? (
              <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                <p style={{ color: '#6b7280' }}>No pending requests. When someone wants to buy your produce, you'll see it here.</p>
              </div>
            ) : (
              <div>
                {pendingRequests.map((req) => (
                  <div key={req._id} className="card" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <h3 style={{ fontWeight: 'bold', fontSize: '1.125rem' }}>{req.batchId?.cropType || 'Produce'}</h3>
                        <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>Batch ID: {req.batchId?.batchId || req.batchId}</p>
                        <p style={{ marginTop: '0.5rem' }}>
                          <strong>Buyer:</strong> {req.buyerId?.name}<br/>
                          <strong>Quantity:</strong> {req.quantity} kg<br/>
                          <strong>Offer Price:</strong> ₹{req.price}<br/>
                          <strong>Location:</strong> {req.location}
                        </p>
                        {req.buyerMessage && (
                          <p style={{ marginTop: '0.5rem', fontStyle: 'italic', color: '#6b7280' }}>
                            "{req.buyerMessage}"
                          </p>
                        )}
                        <p style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#9ca3af' }}>
                          Requested: {new Date(req.timestamp).toLocaleString()}
                        </p>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        <button 
                          onClick={() => handleAcceptRequest(req)}
                          disabled={loading}
                          style={{
                            padding: '0.5rem 1rem',
                            backgroundColor: '#059669',
                            color: 'white',
                            border: 'none',
                            borderRadius: '0.375rem',
                            cursor: 'pointer',
                            fontWeight: 'bold'
                          }}
                        >
                          ✅ Accept
                        </button>
                        <button 
                          onClick={() => handleRejectRequest(req)}
                          disabled={loading}
                          style={{
                            padding: '0.5rem 1rem',
                            backgroundColor: '#dc2626',
                            color: 'white',
                            border: 'none',
                            borderRadius: '0.375rem',
                            cursor: 'pointer',
                            fontWeight: 'bold'
                          }}
                        >
                          ❌ Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* QR Code Modal */}
      {showQRModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '1rem',
            padding: '2rem',
            maxWidth: '400px',
            width: '90%',
            textAlign: 'center'
          }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem', color: '#111827' }}>
              📱 QR Code for Customer
            </h3>
            <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '1rem' }}>
              {showQRModal.cropType} - {showQRModal.batchId}
            </p>
            {showQRModal.qrCode ? (
              <img 
                src={showQRModal.qrCode} 
                alt="QR Code" 
                style={{ 
                  margin: '0 auto 1rem', 
                  maxWidth: '250px',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.5rem'
                }} 
              />
            ) : (
              <div style={{ padding: '2rem', backgroundColor: '#f3f4f6', borderRadius: '0.5rem', marginBottom: '1rem' }}>
                <p style={{ color: '#6b7280' }}>QR Code not available</p>
              </div>
            )}
            <button 
              onClick={() => setShowQRModal(null)}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#6b7280',
                color: 'white',
                borderRadius: '0.375rem',
                border: 'none',
                fontSize: '0.875rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TraderDashboard;