import React, { useEffect, useRef, useState } from 'react';

const QRScanner = ({ onScan, onError }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const scanningRef = useRef(false);
  const [hasCamera, setHasCamera] = useState(null);
  const [error, setError] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanStatus, setScanStatus] = useState('initializing'); // initializing, ready, scanning, found, error

  useEffect(() => {
    startCamera();
    
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      setScanStatus('initializing');
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });
      
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        scanningRef.current = true;
        setHasCamera(true);
        setScanStatus('ready');
        setIsScanning(true);
        requestAnimationFrame(scanQRCode);
      }
    } catch (err) {
      console.error('Camera error:', err);
      setError('Camera not available: ' + err.message);
      setHasCamera(false);
      setScanStatus('error');
      if (onError) onError(err);
    }
  };

  const stopCamera = () => {
    scanningRef.current = false;
    setIsScanning(false);
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const scanQRCode = async () => {
    if (!scanningRef.current || !videoRef.current || !canvasRef.current) {
      return;
    }

    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d', { willReadFrequently: true });

      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Use BarcodeDetector if available
        if ('BarcodeDetector' in window) {
          try {
            const barcodeDetector = new BarcodeDetector({
              formats: ['qr_code']
            });
            
            const barcodes = await barcodeDetector.detect(canvas);
            
            if (barcodes && barcodes.length > 0) {
              const qrValue = barcodes[0].rawValue;
              setScanStatus('found');
              stopCamera();
              onScan(qrValue);
              return;
            }
          } catch (e) {
            // Continue scanning
          }
        }
      }
      
      if (scanningRef.current) {
        requestAnimationFrame(scanQRCode);
      }
    } catch (err) {
      if (scanningRef.current) {
        requestAnimationFrame(scanQRCode);
      }
    }
  };

  // Status colors
  const getStatusColor = () => {
    switch(scanStatus) {
      case 'initializing': return '#f59e0b';
      case 'ready': 
      case 'scanning': return '#059669';
      case 'found': return '#10b981';
      case 'error': return '#dc2626';
      default: return '#6b7280';
    }
  };

  const getStatusText = () => {
    switch(scanStatus) {
      case 'initializing': return '🔄 Starting camera...';
      case 'ready': return '📷 Ready to scan';
      case 'scanning': return '🔍 Scanning for QR code...';
      case 'found': return '✅ QR Code found!';
      case 'error': return '❌ Camera error';
      default: return '...';
    }
  };

  if (hasCamera === false) {
    return (
      <div style={{ 
        padding: '2rem', 
        textAlign: 'center', 
        backgroundColor: '#fef2f2', 
        borderRadius: '0.5rem',
        margin: '1rem 0'
      }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📷</div>
        <p style={{ color: '#dc2626', marginBottom: '1rem', fontWeight: 'bold' }}>
          Camera Not Available
        </p>
        <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
          {error || 'Please allow camera access or use manual entry'}
        </p>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', width: '100%', minHeight: '350px', backgroundColor: '#000', borderRadius: '0.5rem', overflow: 'hidden' }}>
      <video 
        ref={videoRef}
        style={{ width: '100%', height: 'auto', display: 'block' }}
        playsInline
        muted
      />
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      
      {/* Scanning overlay */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '250px',
        height: '250px',
        border: `4px solid ${getStatusColor()}`,
        borderRadius: '1rem',
        boxShadow: `0 0 20px ${getStatusColor()}40`,
        transition: 'border-color 0.3s, box-shadow 0.3s'
      }}>
        {/* Scanning animation line */}
        {isScanning && (
          <div style={{
            position: 'absolute',
            top: '0',
            left: '10px',
            right: '10px',
            height: '4px',
            backgroundColor: '#10b981',
            borderRadius: '2px',
            animation: 'scanLine 2s ease-in-out infinite',
          }} />
        )}
        
        {/* Corner accents */}
        <div style={{ position: 'absolute', top: '-4px', left: '-4px', width: '40px', height: '40px', borderTop: '6px solid #fff', borderLeft: '6px solid #fff', borderRadius: '12px 0 0 0' }}></div>
        <div style={{ position: 'absolute', top: '-4px', right: '-4px', width: '40px', height: '40px', borderTop: '6px solid #fff', borderRight: '6px solid #fff', borderRadius: '0 12px 0 0' }}></div>
        <div style={{ position: 'absolute', bottom: '-4px', left: '-4px', width: '40px', height: '40px', borderBottom: '6px solid #fff', borderLeft: '6px solid #fff', borderRadius: '0 0 0 12px' }}></div>
        <div style={{ position: 'absolute', bottom: '-4px', right: '-4px', width: '40px', height: '40px', borderBottom: '6px solid #fff', borderRight: '6px solid #fff', borderRadius: '0 0 12px 0' }}></div>
      </div>
      
      {/* Status indicator */}
      <div style={{
        position: 'absolute',
        top: '1rem',
        left: '50%',
        transform: 'translateX(-50%)',
        backgroundColor: getStatusColor(),
        color: '#fff',
        padding: '0.5rem 1.5rem',
        borderRadius: '2rem',
        fontSize: '0.875rem',
        fontWeight: 'bold',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
      }}>
        {scanStatus === 'initializing' && '🔄'}
        {scanStatus === 'ready' && '📷'}
        {scanStatus === 'scanning' && '🔍'}
        {scanStatus === 'found' && '✅'}
        {scanStatus === 'error' && '❌'}
        {getStatusText()}
      </div>
      
      {/* Instructions */}
      <div style={{
        position: 'absolute',
        bottom: '1rem',
        left: '50%',
        transform: 'translateX(-50%)',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        color: '#fff',
        padding: '0.75rem 1.5rem',
        borderRadius: '0.5rem',
        fontSize: '0.875rem',
        textAlign: 'center'
      }}>
        📍 Point camera at QR code within the frame
      </div>
      
      {/* Add keyframe animation */}
      <style>{`
        @keyframes scanLine {
          0%, 100% { top: 10px; }
          50% { top: calc(100% - 14px); }
        }
      `}</style>
    </div>
  );
};

export default QRScanner;