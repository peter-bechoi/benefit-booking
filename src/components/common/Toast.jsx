import { useState } from 'react';

export function Toast({ msg, isErr }) {
  return (
    <div style={{
      position: 'fixed', bottom: 32, left: '50%', transform: 'translateX(-50%)',
      background: isErr ? 'var(--err)' : '#111827',
      color: '#fff', padding: '12px 24px', borderRadius: 'var(--r)',
      fontSize: 13, fontWeight: 600, boxShadow: 'var(--shl)', zIndex: 300, whiteSpace: 'nowrap',
    }}>
      {msg}
    </div>
  );
}

export function useToast() {
  const [toast, setToast] = useState(null);
  function show(msg, isErr) {
    setToast({ msg, isErr });
    setTimeout(() => setToast(null), 2800);
  }
  return [toast, show];
}
