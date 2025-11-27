import React, { useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'react-feather';
import '../../styles/admin.css';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastProps {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
  onClose: (id: string) => void;
}

const Toast: React.FC<ToastProps> = ({ 
  id, 
  type, 
  title, 
  message, 
  duration = 5000, 
  onClose 
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(id);
    }, duration);

    return () => clearTimeout(timer);
  }, [id, duration, onClose]);

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="admin-toast-icon" size={24} />;
      case 'error':
        return <XCircle className="admin-toast-icon" size={24} />;
      case 'warning':
        return <AlertCircle className="admin-toast-icon" size={24} />;
      case 'info':
        return <Info className="admin-toast-icon" size={24} />;
    }
  };

  return (
    <div className={`admin-toast ${type}`}>
      {getIcon()}
      <div className="admin-toast-content">
        <div className="admin-toast-title">{title}</div>
        {message && <div className="admin-toast-message">{message}</div>}
      </div>
      <button className="admin-toast-close" onClick={() => onClose(id)}>
        <X size={16} />
      </button>
    </div>
  );
};

export default Toast;
