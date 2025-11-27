import React from 'react';
import { AlertCircle } from 'react-feather';
import '../../styles/admin.css';

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  type?: 'danger' | 'warning' | 'info';
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  type = 'warning'
}) => {
  return (
    <div className="admin-modal-overlay" onClick={onCancel}>
      <div className="admin-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '450px' }}>
        <div className="admin-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: type === 'danger' ? 'var(--admin-error-light)' : 'var(--admin-warning-light)',
              color: type === 'danger' ? 'var(--admin-error)' : 'var(--admin-warning)'
            }}>
              <AlertCircle size={24} />
            </div>
            <h3 className="admin-modal-title">{title}</h3>
          </div>
        </div>
        
        <div className="admin-modal-body">
          <p style={{ color: 'var(--admin-gray-600)', lineHeight: '1.6' }}>{message}</p>
        </div>
        
        <div className="admin-modal-footer">
          <button 
            className="admin-btn admin-btn-ghost" 
            onClick={onCancel}
          >
            {cancelText}
          </button>
          <button 
            className={`admin-btn ${type === 'danger' ? 'admin-btn-error' : 'admin-btn-warning'}`}
            onClick={() => {
              onConfirm();
              onCancel();
            }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
