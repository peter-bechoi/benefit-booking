export function ASec({ title, children }) {
  return (
    <div style={{ padding: 32 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 24 }}>{title}</h1>
      {children}
    </div>
  );
}

export function ASubT({ children, mt }) {
  return (
    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--t2)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '.04em', marginTop: mt || 0 }}>
      {children}
    </div>
  );
}

export function ATable({ cols, children }) {
  return (
    <div style={{ overflowX: 'auto', borderRadius: 'var(--r)', border: '1px solid var(--border)', marginBottom: 16 }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            {cols.map(c => (
              <th key={c} style={{ background: 'var(--s2)', padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--t2)', textTransform: 'uppercase', letterSpacing: '.04em', whiteSpace: 'nowrap' }}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function TD({ children, style }) {
  return <td style={{ padding: '11px 14px', borderTop: '1px solid var(--border)', fontSize: 13, background: '#fff', ...style }}>{children}</td>;
}

export function AB({ c, onClick, children }) {
  const variants = {
    success: { bg: 'var(--okl)', c: 'var(--ok)' },
    danger:  { bg: 'var(--errl)', c: 'var(--err)' },
    primary: { bg: 'var(--al)', c: 'var(--accent)' },
    def:     { bg: 'var(--s2)', c: 'var(--t2)' },
  };
  const s = variants[c] || variants.def;
  return (
    <button onClick={onClick} style={{ padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600, background: s.bg, color: s.c }}>
      {children}
    </button>
  );
}

export function SBadge({ s }) {
  const variants = {
    approved: { l: '승인', c: 'var(--ok)',   bg: 'var(--okl)' },
    pending:  { l: '대기', c: 'var(--warn)', bg: 'var(--warnl)' },
    rejected: { l: '거절', c: 'var(--err)',  bg: 'var(--errl)' },
  };
  const v = variants[s] || variants.pending;
  return <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, fontWeight: 600, background: v.bg, color: v.c }}>{v.l}</span>;
}
