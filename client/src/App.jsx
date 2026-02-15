import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import Login from './pages/Login';
import FarmerDashboard from './pages/FarmerDashboard';
import TraderDashboard from './pages/TraderDashboard';
import RetailerDashboard from './pages/RetailerDashboard';
import ConsumerView from './pages/ConsumerView';
import ScanPage from './pages/ScanPage';
import Participants from './pages/Participants';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/farmer-dashboard" element={<FarmerDashboard />} />
              <Route path="/trader-dashboard" element={<TraderDashboard />} />
              <Route path="/retailer-dashboard" element={<RetailerDashboard />} />
              <Route path="/consumer/:batchId?" element={<ConsumerView />} />
              <Route path="/scan" element={<ScanPage />} />
              <Route path="/participants" element={<Participants />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
