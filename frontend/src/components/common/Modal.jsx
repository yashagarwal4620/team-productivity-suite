import { useEffect } from 'react';

const Modal = ({ isOpen, onClose, title, children, width = 500 }) => {
  // Close on Escape key
  useEffect(() => {
    const handler = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1rem',
    }} onClick={onClose}>
      <div style={{
        background: 'var(--surface)', borderRadius: 14,
        width: '100%', maxWidth: width,
        maxHeight: '90vh', overflowY: 'auto',
        padding: '1.75rem',
        boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
      }} onClick={(e) => e.stopPropagation()}>
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', marginBottom: '1.25rem',
        }}>
          <h3 style={{ fontSize: 18, fontWeight: 700 }}>{title}</h3>
          <button onClick={onClose} style={{
            background: 'none', fontSize: 22,
            color: 'var(--text-secondary)', lineHeight: 1,
            cursor: 'pointer',
          }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;