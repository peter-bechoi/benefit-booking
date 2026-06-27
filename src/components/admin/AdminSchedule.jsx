import { useState, useEffect } from 'react';
import { db } from '../../db';
import { GRADE, GRADE_ORDER, GRADE_LABELS } from '../../constants';
import { fmtDate, toDS } from '../../utils';
import { Modal } from '../common/Modal';
import { ASec, ASubT, ATable, TD, AB } from './shared';

const inp = { border: '1.5px solid var(--border)', borderRadius: 'var(--r)', padding: '8px 10px', fontSize: 13, background: '#fff' };

function gradeChk(g, selected, onToggle) {
  return (
    <label
      key={g}
      style={{
        display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer', fontSize: 12,
        padding: '4px 10px', borderRadius: 20,
        background: selected.includes(g) ? 'var(--al)' : 'var(--s2)',
        color: selected.includes(g) ? 'var(--accent)' : 'var(--t2)',
        fontWeight: selected.includes(g) ? 600 : 400, userSelect: 'none',
      }}
    >
      <input type="checkbox" checked={selected.includes(g)} onChange={() => onToggle(g)} style={{ display: 'none' }} />
      {GRADE_LABELS[g]}
    </label>
  );
}

const EMPTY_GO = { platinum:{s:'',e:''}, gold:{s:'',e:''}, goldlite:{s:'',e:''}, silver:{s:'',e:''}, bronze:{s:'',e:''} };

export function AdminSchedule() {
  const [sch, setSch] = useState(null);
  const [draftGo, setDraftGo] = useState(EMPTY_GO);
  const [saved, setSaved] = useState(false);
  const [range, setRange] = useState({ from: '', to: '', max: 4, grades: ['platinum','gold','goldlite','silver'] });
  const [editSlot, setEditSlot] = useState(null);

  useEffect(() => {
    let s = db.sched();
    if (!s.gradeOpen) s.gradeOpen = { ...EMPTY_GO };
    setSch(s);
    setDraftGo(s.gradeOpen);
  }, []);

  const saveSlots = s => { db.setSched(s); setSch({ ...s }); };

  function saveGradeOpen() {
    const updated = { ...sch, gradeOpen: draftGo };
    db.setSched(updated);
    setSch(updated);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  const isDirty = sch && JSON.stringify(draftGo) !== JSON.stringify(sch.gradeOpen);

  function addRange() {
    if (!range.from || !range.to || range.from > range.to) return;
    const existing = new Set((sch.slots || []).map(s => s.date));
    const newSlots = [];
    let cur = new Date(range.from + 'T00:00:00');
    const end = new Date(range.to + 'T00:00:00');
    while (cur <= end) {
      const ds = toDS(cur);
      if (!existing.has(ds)) newSlots.push({ date: ds, grades: [...range.grades], max: range.max });
      cur.setDate(cur.getDate() + 1);
    }
    if (newSlots.length === 0) return;
    const merged = [...(sch.slots || []), ...newSlots].sort((a, b) => a.date.localeCompare(b.date));
    saveSlots({ ...sch, slots: merged });
    setRange(p => ({ ...p, from: '', to: '' }));
  }

  function toggleGradeInRange(g) {
    setRange(p => ({ ...p, grades: p.grades.includes(g) ? p.grades.filter(x => x !== g) : [...p.grades, g] }));
  }

  function toggleGradeInSlot(g) {
    setEditSlot(p => ({ ...p, grades: p.grades.includes(g) ? p.grades.filter(x => x !== g) : [...p.grades, g] }));
  }

  function saveSlotEdit() {
    saveSlots({ ...sch, slots: sch.slots.map(s => s.date === editSlot.date ? editSlot : s) });
    setEditSlot(null);
  }

  if (!sch) return null;

  return (
    <ASec title="일정 관리">
      {/* 등급별 신청 오픈 기간 */}
      <ASubT>등급별 신청 오픈 기간</ASubT>
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r)', overflow: 'hidden', marginBottom: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr 1fr', background: 'var(--s2)', padding: '8px 16px', fontSize: 11, fontWeight: 700, color: 'var(--t2)', textTransform: 'uppercase', letterSpacing: '.04em', gap: 16 }}>
          <span>등급</span><span>신청 시작</span><span>신청 종료</span>
        </div>
        {GRADE_ORDER.map((g, i) => (
          <div key={g} style={{ display: 'grid', gridTemplateColumns: '140px 1fr 1fr', gap: 16, padding: '10px 16px', borderTop: i === 0 ? 'none' : '1px solid var(--border)', alignItems: 'center', background: '#fff' }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: GRADE[g]?.c || '#333' }}>{GRADE_LABELS[g]}</span>
            <input type="datetime-local" style={{ ...inp, width: '100%' }} value={draftGo[g]?.s || ''}
              onChange={e => setDraftGo(p => ({ ...p, [g]: { ...p[g], s: e.target.value } }))} />
            <input type="datetime-local" style={{ ...inp, width: '100%' }} value={draftGo[g]?.e || ''}
              onChange={e => setDraftGo(p => ({ ...p, [g]: { ...p[g], e: e.target.value } }))} />
          </div>
        ))}
        <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12 }}>
          {saved && (
            <span style={{ fontSize: 13, color: 'var(--ok)', fontWeight: 600 }}>✓ 저장되었습니다</span>
          )}
          {isDirty && !saved && (
            <span style={{ fontSize: 12, color: 'var(--t3)' }}>저장되지 않은 변경사항이 있습니다</span>
          )}
          <button
            onClick={saveGradeOpen}
            disabled={!isDirty}
            style={{
              padding: '8px 20px', borderRadius: 'var(--r)', fontSize: 13, fontWeight: 700,
              background: isDirty ? 'var(--accent)' : 'var(--border)',
              color: '#fff', cursor: isDirty ? 'pointer' : 'not-allowed',
            }}
          >
            저장
          </button>
        </div>
      </div>

      {/* 날짜별 C1 구좌 */}
      <ASubT mt={16}>날짜별 C1 구좌</ASubT>
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--r)', padding: 16, marginBottom: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--t2)', marginBottom: 12 }}>기간 일괄 추가</div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--t2)', display: 'block', marginBottom: 4 }}>시작일</label>
            <input type="date" style={inp} value={range.from} onChange={e => setRange(p => ({ ...p, from: e.target.value }))} />
          </div>
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--t2)', display: 'block', marginBottom: 4 }}>종료일</label>
            <input type="date" style={inp} value={range.to} onChange={e => setRange(p => ({ ...p, to: e.target.value }))} />
          </div>
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--t2)', display: 'block', marginBottom: 4 }}>슬롯</label>
            <select style={inp} value={range.max} onChange={e => setRange(p => ({ ...p, max: +e.target.value }))}>
              <option value={2}>2슬롯</option>
              <option value={4}>4슬롯</option>
            </select>
          </div>
          <button onClick={addRange} style={{ padding: '8px 16px', borderRadius: 'var(--r)', background: 'var(--accent)', color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap' }}>일괄 추가</button>
        </div>
        <div style={{ marginTop: 12 }}>
          <label style={{ fontSize: 11, fontWeight: 600, color: 'var(--t2)', display: 'block', marginBottom: 8 }}>접근 가능 등급</label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {GRADE_ORDER.map(g => gradeChk(g, range.grades, toggleGradeInRange))}
          </div>
        </div>
      </div>

      <ATable cols={['날짜', '접근 등급', '최대슬롯', '슬롯 조정', '수정', '삭제']}>
        {(sch.slots || []).map(sl => (
          <tr key={sl.date}>
            <TD>{fmtDate(sl.date)}</TD>
            <TD style={{ fontSize: 11 }}>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                {sl.grades.map(g => (
                  <span key={g} style={{ padding: '2px 6px', borderRadius: 20, fontSize: 10, fontWeight: 600, background: GRADE[g]?.bg || '#f3f4f6', color: GRADE[g]?.c || '#333' }}>{GRADE_LABELS[g]}</span>
                ))}
              </div>
            </TD>
            <TD><strong>{sl.max}</strong></TD>
            <TD>
              <div style={{ display: 'flex', gap: 4 }}>
                {[2, 4].map(n => (
                  <AB key={n} c={sl.max === n ? 'primary' : 'def'} onClick={() => saveSlots({ ...sch, slots: sch.slots.map(s => s.date === sl.date ? { ...s, max: n } : s) })}>{n}슬롯</AB>
                ))}
              </div>
            </TD>
            <TD><AB c="primary" onClick={() => setEditSlot({ ...sl })}>수정</AB></TD>
            <TD><AB c="danger" onClick={() => saveSlots({ ...sch, slots: sch.slots.filter(s => s.date !== sl.date) })}>삭제</AB></TD>
          </tr>
        ))}
      </ATable>

      {editSlot && (
        <Modal onClose={() => setEditSlot(null)}>
          <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 16 }}>{fmtDate(editSlot.date)} 수정</div>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--t2)', marginBottom: 8 }}>접근 가능 등급</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {GRADE_ORDER.map(g => gradeChk(g, editSlot.grades, toggleGradeInSlot))}
            </div>
          </div>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--t2)', marginBottom: 8 }}>최대 슬롯</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {[2, 4].map(n => (
                <button key={n} onClick={() => setEditSlot(p => ({ ...p, max: n }))}
                  style={{ flex: 1, padding: 10, borderRadius: 'var(--r)', fontWeight: 700, fontSize: 14, cursor: 'pointer', border: '2px solid ' + (editSlot.max === n ? 'var(--accent)' : 'var(--border)'), background: editSlot.max === n ? 'var(--al)' : '#fff', color: editSlot.max === n ? 'var(--accent)' : 'var(--t2)' }}
                >{n}슬롯</button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setEditSlot(null)} style={{ flex: 1, padding: 11, borderRadius: 'var(--r)', background: 'var(--s2)', color: 'var(--t2)', fontWeight: 600, fontSize: 14 }}>취소</button>
            <button onClick={saveSlotEdit} style={{ flex: 1, padding: 11, borderRadius: 'var(--r)', background: 'var(--accent)', color: '#fff', fontWeight: 600, fontSize: 14 }}>저장</button>
          </div>
        </Modal>
      )}
    </ASec>
  );
}
