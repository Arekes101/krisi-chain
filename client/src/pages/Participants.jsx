import React, { useState, useEffect } from 'react';
import { userAPI } from '../services/api';

const Participants = () => {
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadParticipants();
  }, []);

  const loadParticipants = async () => {
    try {
      const response = await userAPI.getAllUsers();
      if (response.data.success) {
        setParticipants(response.data.data.all);
      }
    } catch (error) {
      console.error('Error loading participants:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadge = (role) => {
    const styles = {
      farmer: { bg: '#d1fae5', color: '#065f46', label: '🌾 Farmer' },
      trader: { bg: '#dbeafe', color: '#1e40af', label: '🚛 Trader' },
      retailer: { bg: '#fef3c7', color: '#92400e', label: '🏪 Retailer' }
    };
    const style = styles[role] || styles.farmer;
    return (
      <span style={{
        backgroundColor: style.bg,
        color: style.color,
        padding: '0.25rem 0.75rem',
        borderRadius: '9999px',
        fontSize: '0.75rem',
        fontWeight: '600'
      }}>
        {style.label}
      </span>
    );
  };

  const getTrustBadge = (score) => {
    let color = '#059669';
    if (score < 70) color = '#f59e0b';
    if (score < 50) color = '#dc2626';
    return (
      <span style={{
        color: color,
        fontWeight: '600',
        fontSize: '0.875rem'
      }}>
        {score}%
      </span>
    );
  };

  const filteredParticipants = participants.filter(p => {
    const matchesFilter = filter === 'all' || p.role === filter;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.phone.includes(searchTerm);
    return matchesFilter && matchesSearch;
  });

  const counts = {
    all: participants.length,
    farmer: participants.filter(p => p.role === 'farmer').length,
    trader: participants.filter(p => p.role === 'trader').length,
    retailer: participants.filter(p => p.role === 'retailer').length
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <p>Loading participants...</p>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
      <div style={{ backgroundColor: 'white', borderBottom: '1px solid #e5e7eb', padding: '1.5rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#111827' }}>👥 Platform Participants</h1>
          <p style={{ color: '#6b7280' }}>All farmers, traders, and retailers on the platform</p>
        </div>
      </div>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setFilter('all')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '0.375rem',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '600',
              backgroundColor: filter === 'all' ? '#059669' : '#e5e7eb',
              color: filter === 'all' ? 'white' : '#374151'
            }}
          >
            All ({counts.all})
          </button>
          <button
            onClick={() => setFilter('farmer')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '0.375rem',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '600',
              backgroundColor: filter === 'farmer' ? '#059669' : '#e5e7eb',
              color: filter === 'farmer' ? 'white' : '#374151'
            }}
          >
            🌾 Farmers ({counts.farmer})
          </button>
          <button
            onClick={() => setFilter('trader')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '0.375rem',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '600',
              backgroundColor: filter === 'trader' ? '#059669' : '#e5e7eb',
              color: filter === 'trader' ? 'white' : '#374151'
            }}
          >
            🚛 Traders ({counts.trader})
          </button>
          <button
            onClick={() => setFilter('retailer')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '0.375rem',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '600',
              backgroundColor: filter === 'retailer' ? '#059669' : '#e5e7eb',
              color: filter === 'retailer' ? 'white' : '#374151'
            }}
          >
            🏪 Retailers ({counts.retailer})
          </button>
          <input
            type="text"
            placeholder="Search by name, location, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input"
            style={{ marginLeft: 'auto', width: '300px' }}
          />
        </div>

        <div className="card" style={{ overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f9fafb', borderBottom: '2px solid #e5e7eb' }}>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Name</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Role</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Phone</th>
                  <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#374151' }}>Location</th>
                  <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', color: '#374151' }}>Trust Score</th>
                </tr>
              </thead>
              <tbody>
                {filteredParticipants.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>
                      No participants found
                    </td>
                  </tr>
                ) : (
                  filteredParticipants.map((p, index) => (
                    <tr key={p._id || index} style={{ borderBottom: '1px solid #e5e7eb' }}>
                      <td style={{ padding: '1rem', fontWeight: '600', color: '#111827' }}>{p.name}</td>
                      <td style={{ padding: '1rem' }}>{getRoleBadge(p.role)}</td>
                      <td style={{ padding: '1rem', color: '#6b7280' }}>{p.phone}</td>
                      <td style={{ padding: '1rem', color: '#6b7280' }}>{p.location}</td>
                      <td style={{ padding: '1rem', textAlign: 'center' }}>{getTrustBadge(p.trustScore)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Participants;
