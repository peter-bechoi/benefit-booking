export function Modal({ onClose, children }) {
  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,.45)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200,
      }}
    >
      <div style={{
        background: '#fff', borderRadius: 'var(--rl)', padding: 28,
        width: 380, maxWidth: '92vw', boxShadow: 'var(--shl)',
      }}>
        {children}
      </div>
    </div>
  );
}
