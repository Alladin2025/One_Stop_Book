import React from 'react';
import '../../styles/admin.css';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  fullScreen?: boolean;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ size = 'md', fullScreen = false }) => {
  let sizeClass = '';
  if (size === 'sm') {
    sizeClass = 'admin-spinner-sm';
  } else if (size === 'lg') {
    sizeClass = 'admin-spinner-lg';
  }
  const spinnerClass = `admin-spinner ${sizeClass}`;

  if (fullScreen) {
    return (
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(255, 255, 255, 0.9)',
        zIndex: 9999
      }}>
        <div className={spinnerClass} />
      </div>
    );
  }

  return (
    <div className="admin-loading">
      <div className={spinnerClass} />
    </div>
  );
};

export default LoadingSpinner;
