import React from 'react';

/**
 * Loading Spinner Component
 * Shows a centered loading indicator
 */
export const LoadingSpinner = ({ size = 'medium', message = 'Loading...' }) => {
  const sizeMap = {
    small: '24px',
    medium: '40px',
    large: '64px'
  };

  const spinnerSize = sizeMap[size] || sizeMap.medium;

  return (
    <div style={styles.container}>
      <div 
        style={{
          ...styles.spinner,
          width: spinnerSize,
          height: spinnerSize,
          borderWidth: size === 'small' ? '2px' : '4px'
        }}
      />
      {message && <p style={styles.message}>{message}</p>}
    </div>
  );
};

/**
 * Loading Overlay Component
 * Shows a full-screen overlay with spinner
 */
export const LoadingOverlay = ({ message = 'Loading...' }) => (
  <div style={styles.overlay}>
    <LoadingSpinner size="large" message={message} />
  </div>
);

/**
 * Skeleton Loader Component
 * Shows placeholder content while loading
 */
export const SkeletonLoader = ({ count = 1, height = '60px' }) => (
  <div style={styles.skeletonContainer}>
    {Array.from({ length: count }).map((_, index) => (
      <div 
        key={index} 
        style={{...styles.skeleton, height}}
      />
    ))}
  </div>
);

/**
 * Button with Loading State
 */
export const LoadingButton = ({ 
  loading, 
  children, 
  disabled, 
  loadingText = 'Loading...',
  ...props 
}) => (
  <button 
    disabled={loading || disabled}
    style={{
      ...styles.button,
      opacity: loading || disabled ? 0.7 : 1,
      cursor: loading || disabled ? 'not-allowed' : 'pointer'
    }}
    {...props}
  >
    {loading ? (
      <span style={styles.buttonContent}>
        <span style={styles.miniSpinner} />
        {loadingText}
      </span>
    ) : children}
  </button>
);

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem'
  },
  spinner: {
    border: '4px solid #f3f4f6',
    borderTop: '4px solid #059669',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  },
  message: {
    marginTop: '1rem',
    color: '#6b7280',
    fontSize: '0.875rem'
  },
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999
  },
  skeletonContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    width: '100%'
  },
  skeleton: {
    background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.5s infinite',
    borderRadius: '0.375rem'
  },
  button: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#059669',
    color: 'white',
    border: 'none',
    borderRadius: '0.5rem',
    fontWeight: '600',
    fontSize: '1rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    transition: 'opacity 0.2s'
  },
  buttonContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem'
  },
  miniSpinner: {
    width: '16px',
    height: '16px',
    border: '2px solid rgba(255,255,255,0.3)',
    borderTop: '2px solid white',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    display: 'inline-block'
  }
};

// Add keyframes via style injection
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    @keyframes shimmer {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
  `;
  document.head.appendChild(styleSheet);
}

export default LoadingSpinner;
