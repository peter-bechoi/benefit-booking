import { useState, useEffect } from 'react';
import { db } from '../../db';
import { GRADE, ACHIEVE } from '../../constants';
import { ASec, ATable, TD } from './shared';

const sel = { border: '1.5px solid var(--border)', borderRadius: 'var(--r)', padding: '6px 8px', fontSize: 13, background: '#fff' };
const num = { border: '1.5px solid var(--border)', borderRadius: 'var(--r)', padding: '6px 8px', fontSize: 13, background: '#fff', width: 70, textAlign: 'center' };

export function AdminVendors() {
  const [vendors, setV] = useState([]);
  const [drafts, setDrafts] = useState({});

  useEffect(() => { setV(db.vendors()); }, []);

  function initDraft(v) {
    return { grade: v.grade, color: v.color, c1Budget: v.c1?.budget ?? 0 };
  }

  function setField(v, field, value) {
    setDrafts(p => ({ ...p, [v.vid]: { ...(p[v.vid] || initDraft(v)), [field]: value } }));
  }

  function isDirty(v) {
    const d = drafts[v.vid];
    if (!d) return false;
    return (
      d.grade !== v.grade ||
      d.color !== v.color ||
      d.c1Budget !== (v.c1?.budget ?? 0)
    );
  }

  function saveVendor(vid) {
    const d = drafts[vid];
    if (!d) return;
    const updated = vendors.map(v => {
      if (v.vid !== vid) return v;
      const c1 = d.c1Budget > 0 ? { budget: d.c1Budget } : null;
      return { ...v, grade: d.grade, color: d.color, c1 };
    });
    db.setVendors(updated);
    setV(updated);
    setDrafts(p => { const n = { ...p }; delete n[vid]; return n; });
  }

  function getGrade(v) { return drafts[v.vid]?.grade ?? v.grade; }
  function getColor(v) { return drafts[v.vid]?.color ?? v.color; }
  function getBudget(v) { return drafts[v.vid]?.c1Budget ?? (v.c1?.budget ?? 0); }

  return (
    <ASec title="벤더 관리">
      <ATable cols={['업체명', '등급', '달성', 'C1 슬롯 수', '저장']}>
        {vendors.map(v => {
          const dirty = isDirty(v);
          return (
            <tr key={v.vid}>
              <TD><strong>{v.name}</strong></TD>
              <TD>
                <select style={sel} value={getGrade(v)} onChange={e => setField(v, 'grade', e.target.value)}>
                  {['platinum','gold','goldlite','silver','bronze'].map(g => (
                    <option key={g} value={g} style={{ color: GRADE[g]?.c }}>{g}</option>
                  ))}
                </select>
              </TD>
              <TD>
                <select style={sel} value={getColor(v)} onChange={e => setField(v, 'color', e.target.value)}>
                  {['green','orange','red'].map(c => (
                    <option key={c} value={c} style={{ color: { green:'#16a34a', orange:'#d97706', red:'#dc2626' }[c] }}>{c}</option>
                  ))}
                </select>
              </TD>
              <TD>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input
                    type="number" style={num} min={0} step={1}
                    value={getBudget(v)}
                    onChange={e => setField(v, 'c1Budget', Math.max(0, +e.target.value))}
                  />
                  <span style={{ fontSize: 11, color: 'var(--t3)' }}>슬롯</span>
                </div>
              </TD>
              <TD>
                <button
                  onClick={() => saveVendor(v.vid)}
                  disabled={!dirty}
                  style={{
                    padding: '5px 14px', borderRadius: 20, fontSize: 12, fontWeight: 700,
                    background: dirty ? 'var(--accent)' : 'var(--s2)',
                    color: dirty ? '#fff' : 'var(--t3)',
                    cursor: dirty ? 'pointer' : 'not-allowed',
                    transition: 'all .15s',
                  }}
                >
                  저장
                </button>
              </TD>
            </tr>
          );
        })}
      </ATable>
      <div style={{ marginTop: 12, padding: '10px 14px', background: 'var(--al)', borderRadius: 'var(--r)', fontSize: 12, color: 'var(--accent)', lineHeight: 1.7 }}>
        <strong>슬롯 계산 기준:</strong> C1 100% 신청 = 2슬롯, C1 50% 신청 = 1슬롯<br />
        예) 4슬롯 → 100%×2, 또는 50%×4, 또는 100%×1 + 50%×2 조합 가능
      </div>
    </ASec>
  );
}
