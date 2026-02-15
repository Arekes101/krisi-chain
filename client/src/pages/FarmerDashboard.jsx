import React, { useState, useEffect } from 'react';
import { batchAPI, transactionAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LocationCapture from '../components/LocationCapture';
import MiniJourneyMap from '../components/MiniJourneyMap';

const FarmerDashboard = () => {
  const { user } = useAuth();
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [qrCode, setQrCode] = useState(null);
  const [farmLocationData, setFarmLocationData] = useState(null);
  const [showQRModal, setShowQRModal] = useState(null);
  const [activeTab, setActiveTab] = useState('batches'); // batches, requests
  const [pendingRequests, setPendingRequests] = useState([]);
  const [formData, setFormData] = useState({
    cropType: '',
    quantity: '',
    harvestDate: '',
    organic: false,
    pesticideUsed: false,
    farmLocation: '',
    farmCoordinates: null
  });

  useEffect(() => {
    if (user) {
      loadBatches();
      loadPendingRequests();
    }
  }, [user]);

  const loadBatches = async () => {
    try {
      const response = await batchAPI.getFarmerBatches(user.id);
      if (response.data.success) {
        setBatches(response.data.data);
      }
    } catch (error) {
      console.error('Error loading batches:', error);
    }
  };

  const loadPendingRequests = async () => {
    try {
      const response = await transactionAPI.getSellerRequests(user.id);
      if (response.data.success) {
        setPendingRequests(response.data.data);
      }
    } catch (error) {
      console.error('Error loading requests:', error);
    }
  };

  const handleAcceptRequest = async (request) => {
    setLoading(true);
    try {
      const response = await transactionAPI.respondToRequest({
        transactionId: request._id,
        sellerId: user.id,
        action: 'accept',
        sellerMessage: 'Your request has been accepted!'
      });

      if (response.data.success) {
        alert('✅ Request accepted! Transaction complete.');
        loadPendingRequests();
        loadBatches();
      }
    } catch (error) {
      alert('❌ Error: ' + (error.response?.data?.message || 'Failed to accept'));
    } finally {
      setLoading(false);
    }
  };

  const handleRejectRequest = async (request) => {
    setLoading(true);
    try {
      const response = await transactionAPI.respondToRequest({
        transactionId: request._id,
        sellerId: user.id,
        action: 'reject',
        sellerMessage: 'Request declined'
      });

      if (response.data.success) {
        alert('ℹ️ Request declined');
        loadPendingRequests();
      }
    } catch (error) {
      alert('❌ Error: ' + (error.response?.data?.message || 'Failed to reject'));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setQrCode(null);

    try {
      // Only send coordinates if we have valid latitude/longitude
      const coordinatesToSend = farmLocationData?.latitude && farmLocationData?.longitude 
        ? { latitude: farmLocationData.latitude, longitude: farmLocationData.longitude }
        : null;

      const batchData = {
        farmerId: user.id,
        cropType: formData.cropType,
        quantity: Number(formData.quantity),
        harvestDate: formData.harvestDate,
        organic: formData.organic,
        pesticideUsed: formData.pesticideUsed,
        farmLocation: formData.farmLocation,
        farmCoordinates: coordinatesToSend
      };

      const response = await batchAPI.create(batchData);

      if (response.data.success) {
        setQrCode(response.data.data.qrCode);
        setFormData({
          cropType: '',
          quantity: '',
          harvestDate: '',
          organic: false,
          pesticideUsed: false,
          farmLocation: ''
        });
        setFarmLocationData(null);
        loadBatches();
        alert('Batch created successfully!');
      }
    } catch (error) {
      console.error('Error creating batch:', error);
      alert('Failed to create batch');
    } finally {
      setLoading(false);
    }
  };

  const downloadQR = () => {
    if (qrCode) {
      const link = document.createElement('a');
      link.href = qrCode;
      link.download = `batch-qr-${Date.now()}.png`;
      link.click();
    }
  };

  if (!user) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <p>Please login to access the farmer dashboard</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
      {/* Header */}
      <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb', padding: '1.5rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827' }}>Farmer Dashboard</h1>
            <p style={{ color: '#6b7280' }}>Welcome back, <strong style={{ color: '#059669' }}>{user.name}</strong></p>
          </div>
          <button
            onClick={() => { setShowForm(!showForm); setActiveTab('batches'); }}
            className="btn-primary"
          >
            {showForm ? 'Cancel' : '+ Create New Batch'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', gap: '1rem', padding: '0 1rem' }}>
          <button
            onClick={() => setActiveTab('batches')}
            style={{
              padding: '1rem 1.5rem',
              borderBottom: activeTab === 'batches' ? '3px solid #059669' : '3px solid transparent',
              color: activeTab === 'batches' ? '#059669' : '#6b7280',
              fontWeight: activeTab === 'batches' ? 'bold' : 'normal',
              background: 'none',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            📦 My Batches ({batches.length})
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

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
        {/* Pending Requests */}
        {activeTab === 'requests' && (
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem' }}>📋 Requests to Buy Your Produce</h2>
            {pendingRequests.length === 0 ? (
              <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                <p style={{ color: '#6b7280' }}>No pending requests. When traders want to buy your produce, you'll see it here.</p>
              </div>
            ) : (
              <div>
                {pendingRequests.map((req) => (
                  <div key={req._id} className="card" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <h3 style={{ fontWeight: 'bold', fontSize: '1.125rem' }}>{req.batchId?.cropType || 'Produce'}</h3>
                        <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>Quantity: {req.quantity} kg | Offer: ₹{req.price}</p>
                        <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>Buyer: {req.buyerId?.name} ({req.buyerId?.role})</p>
                        {req.buyerMessage && <p style={{ fontStyle: 'italic', color: '#6b7280', marginTop: '0.5rem' }}>"{req.buyerMessage}"</p>}
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button onClick={() => handleAcceptRequest(req)} disabled={loading} style={{ padding: '0.5rem 1rem', backgroundColor: '#059669', color: 'white', border: 'none', borderRadius: '0.375rem', cursor: 'pointer', fontWeight: 'bold' }}>✅ Accept</button>
                        <button onClick={() => handleRejectRequest(req)} disabled={loading} style={{ padding: '0.5rem 1rem', backgroundColor: '#dc2626', color: 'white', border: 'none', borderRadius: '0.375rem', cursor: 'pointer', fontWeight: 'bold' }}>❌ Reject</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Create Batch Form */}
        {showForm && activeTab === 'batches' && (
          <div className="card" style={{ marginBottom: '2rem', padding: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem', color: '#111827' }}>
              Create New Produce Batch
            </h2>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>Crop Type</label>
                  <select name="cropType" value={formData.cropType} onChange={handleChange} className="input" required>
                    <option value="">Select crop</option>
                    <option value="Tomato">Tomato</option>
                    <option value="Rice">Rice</option>
                    <option value="Wheat">Wheat</option>
                    <option value="Potato">Potato</option>
                    <option value="Onion">Onion</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>Quantity (kg)</label>
                  <input type="number" name="quantity" value={formData.quantity} onChange={handleChange} className="input" placeholder="Enter quantity" required />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>Harvest Date</label>
                  <input type="date" name="harvestDate" value={formData.harvestDate} onChange={handleChange} className="input" required />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }}>Farm Location</label>
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <input 
                      type="text" 
                      name="farmLocation" 
                      value={formData.farmLocation} 
                      onChange={handleChange} 
                      className="input" 
                      placeholder="Enter location (e.g., Delhi, Chennai)"
                      style={{ flex: 1 }}
                    />
                  </div>
                  <LocationCapture
                    onLocationChange={(location) => {
                      setFarmLocationData(location);
                      if (location) {
                        const locationText = location.manualInput || location.city || `${location.latitude?.toFixed(4)}, ${location.longitude?.toFixed(4)}`;
                        setFormData(prev => ({ ...prev, farmLocation: prev.farmLocation || locationText }));
                      }
                    }}
                    initialLocation={farmLocationData}
                    required={false}
                    autoCapture={true}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '2rem', marginBottom: '1rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input type="checkbox" name="organic" checked={formData.organic} onChange={handleChange} />
                  <span>Organic Produce</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input type="checkbox" name="pesticideUsed" checked={formData.pesticideUsed} onChange={handleChange} />
                  <span>Pesticide Used</span>
                </label>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="submit" disabled={loading} className="btn-primary">
                  {loading ? 'Creating...' : 'Create Batch & Generate QR'}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* QR Code Display */}
        {qrCode && (
          <div className="card" style={{ marginBottom: '2rem', padding: '2rem', textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem', color: '#059669' }}>✅ Batch Created Successfully!</h3>
            <img src={qrCode} alt="Batch QR Code" style={{ margin: '0 auto 1rem', maxWidth: '250px' }} />
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button onClick={downloadQR} className="btn-primary">Download QR Code</button>
              <button onClick={() => setQrCode(null)} className="btn-secondary">Close</button>
            </div>
          </div>
        )}

        {/* Batches List */}
        <div className="card">
          <div style={{ padding: '1.5rem', borderBottom: '1px solid #e5e7eb' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#111827' }}>My Batches</h2>
          </div>
          
          {batches.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center' }}>
              <p style={{ color: '#6b7280' }}>No batches created yet. Create your first batch above!</p>
            </div>
          ) : (
            <div>
              {batches.map((batch) => (
                <div key={batch._id} style={{ padding: '1.5rem', borderBottom: '1px solid #e5e7eb' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div>
                      <h3 style={{ fontWeight: 'bold', fontSize: '1.125rem', color: '#111827' }}>{batch.cropType}</h3>
                      <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>Batch ID: {batch.batchId}</p>
                      <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>Quantity: {batch.quantity} kg</p>
                      <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>Harvested: {new Date(batch.harvestDate).toLocaleDateString()}</p>
                      {batch.organic && (
                        <span style={{ display: 'inline-block', backgroundColor: '#d1fae5', color: '#065f46', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: '600', marginTop: '0.5rem' }}>
                          Organic
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                      <span style={{ 
                        display: 'inline-block', 
                        padding: '0.5rem 1rem', 
                        borderRadius: '9999px', 
                        fontSize: '0.875rem', 
                        fontWeight: '600',
                        backgroundColor: batch.status === 'active' ? '#d1fae5' : '#f3f4f6',
                        color: batch.status === 'active' ? '#065f46' : '#6b7280'
                      }}>
                        {batch.status === 'active' ? 'Active' : 'Sold'}
                      </span>
                      {batch.qrCode && (
                        <button 
                          onClick={() => setShowQRModal(batch)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                            padding: '0.375rem 0.75rem',
                            backgroundColor: '#3b82f6',
                            color: 'white',
                            borderRadius: '0.375rem',
                            fontSize: '0.75rem',
                            fontWeight: '600',
                            border: 'none',
                            cursor: 'pointer'
                          }}
                        >
                          📱 View QR
                        </button>
                      )}
                    </div>
                  </div>
                  
                  {/* Show journey map if there are transactions */}
                  {batch.transactions && batch.transactions.length > 0 && (
                    <div style={{ marginTop: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '1rem' }}>🗺️</span>
                        <span style={{ fontWeight: '600', color: '#111827' }}>Produce Journey</span>
                        <span style={{ backgroundColor: '#dbeafe', color: '#1e40af', padding: '0.125rem 0.5rem', borderRadius: '9999px', fontSize: '0.75rem' }}>
                          {batch.transactions.length + 1} stops
                        </span>
                      </div>
                      <MiniJourneyMap 
                        transactions={batch.transactions} 
                        farmCoordinates={batch.farmCoordinates}
                        farmLocation={batch.farmLocation}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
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
              📱 Batch QR Code
            </h3>
            <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '1rem' }}>
              {showQRModal.cropType} - {showQRModal.batchId}
            </p>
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
            <p style={{ color: '#6b7280', fontSize: '0.75rem', marginBottom: '1rem' }}>
              Share this QR code with traders to track your produce
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <a 
                href={showQRModal.qrCode} 
                download={`batch-qr-${showQRModal.batchId}.png`}
                style={{
                  padding: '0.5rem 1rem',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  borderRadius: '0.375rem',
                  textDecoration: 'none',
                  fontSize: '0.875rem',
                  fontWeight: '600'
                }}
              >
                ⬇️ Download QR
              </a>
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
        </div>
      )}
    </div>
  );
};

export default FarmerDashboard;
