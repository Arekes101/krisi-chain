import React from 'react';
import { Link } from 'react-router-dom';

const Landing = () => {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
      {/* Hero Section */}
      <section style={{ backgroundColor: '#059669', color: 'white', padding: '4rem 1rem', textAlign: 'center' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '3rem', fontWeight: 'bold', marginBottom: '1rem' }}>
            Know Your Food Journey
          </h1>
          <p style={{ fontSize: '1.25rem', marginBottom: '2rem', opacity: 0.9 }}>
            Track agricultural produce from farm to table with blockchain verification
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/scan" className="btn-primary" style={{ fontSize: '1.125rem', padding: '1rem 2rem', textDecoration: 'none', display: 'inline-block' }}>
              Scan QR Code
            </Link>
            <Link to="/login" style={{ backgroundColor: 'white', color: '#059669', padding: '1rem 2rem', borderRadius: '0.5rem', fontWeight: '600', textDecoration: 'none', display: 'inline-block' }}>
              Get Started
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section style={{ padding: '4rem 1rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: '2rem', fontWeight: 'bold', marginBottom: '3rem', color: '#111827' }}>
            How It Works
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
            {[
              { icon: '🌱', title: 'Farmer', desc: 'Creates batch with harvest details and generates QR code' },
              { icon: '🚛', title: 'Trader', desc: 'Scans QR and adds transaction records at each transfer' },
              { icon: '🏪', title: 'Retailer', desc: 'Finalizes product and generates consumer QR code' },
              { icon: '👤', title: 'Consumer', desc: 'Scans QR to view complete journey and verify authenticity' }
            ].map((step, index) => (
              <div key={index} className="card" style={{ padding: '2rem', textAlign: 'center' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{step.icon}</div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem', color: '#111827' }}>{step.title}</h3>
                <p style={{ color: '#6b7280' }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '4rem 1rem', backgroundColor: 'white' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: '2rem', fontWeight: 'bold', marginBottom: '3rem', color: '#111827' }}>
            Key Features
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            {[
              { title: 'Tamper-Proof', desc: 'Blockchain technology ensures data cannot be altered or deleted' },
              { title: 'Price Transparency', desc: 'Track price changes across the entire supply chain' },
              { title: 'Verified Authenticity', desc: 'Verify organic claims and product origin with cryptographic proof' },
              { title: 'Real-time Tracking', desc: 'Instant updates as produce moves through the supply chain' }
            ].map((feature, index) => (
              <div key={index} style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 'bold', marginBottom: '0.5rem', color: '#059669' }}>{feature.title}</h3>
                <p style={{ color: '#6b7280' }}>{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ backgroundColor: '#111827', color: '#9ca3af', padding: '2rem 1rem', textAlign: 'center' }}>
        <p>© 2026 KrishiChain. Blockchain Based Agricultural Traceability System.</p>
      </footer>
    </div>
  );
};

export default Landing;
