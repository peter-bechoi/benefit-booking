import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db, slotInfo } from '../../db';
import { GRADE, ACHIEVE } from '../../constants';
import { DOW, fmtDate, toDS } from '../../utils';
import { Modal } from '../common/Modal';
import { Toast, useToast } from '../common/Toast';

function CalCell({ date, getDay, isGradeOk, isGradeForDate, myForDate, clickDay, sel, canApply }) {
  const ds = toDS(date);
  const day = getDay(date);
  const grOk = isGradeOk(date);
  const grMatch = isGradeForDate(date);
  const info = day ? slotInfo(ds) : null;
  const mine = myForDate(date);
  const hasMine = mine.length > 0;
  const isSel = sel === ds;
  const dow = date.getDay();

  // Clickable if vendor has apps here (to view/cancel) OR can apply
  const clickable = day && (hasMine || (canApply && grOk && !(info?.full)));

  let bg = 'transparent', border = 'transparent', numC = 'var(--t3)';
  if (day && grMatch) {
    numC = dow === 0 ? '#ef4444' : dow === 6 ? '#3b82f6' : 'var(--text)';
    if (hasMine) { bg = 'var(--al)'; border = 'var(--accent)'; }
    else if (info && info.full) { bg = '#f9fafb'; border = 'var(--border)'; }
    else if (isSel) { bg = 'var(--al)'; border = 'var(--accent)'; }
    else { bg = '#fff'; border = 'var(--border)'; }
  }

  return (
    <div
      onClick={() => clickDay(date)}
      style={{
        borderRadius: 'var(--r)', padding: '6px 5px', minHeight: 60,
        cursor: clickable ? 'pointer' : 'default',
        border: '1.5px solid ' + border, background: bg, transition: 'all .12s',
      }}
    >
      <span style={{ fontSize: 12, fontWeight: 600, color: numC, display: 'block', marginBottom: 3 }}>
        {date.getDate()}
      </span>
      {day && grMatch ? (
        hasMine ? (
          <span style={{ fontSize: 9, fontWeight: 700, color: 'var(--accent)', background: 'rgba(239,108,0,.12)', padding: '1px 4px', borderRadius: 3 }}>신청완료</span>
        ) : info && info.full ? (
          <span style={{ fontSize: 9, color: 'var(--t3)', background: 'var(--s2)', padding: '1px 4px', borderRadius: 3, fontWeight: 600 }}>마감</span>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 2 }}>
            <div style={{ height: 4, borderRadius: 2, background: info && info.used >= 2 ? '#d1d5db' : '#bfdbfe', width: '100%' }} />
            <div style={{ display: 'flex', gap: 1 }}>
              <div style={{ height: 4, borderRadius: 2, flex: 1, background: info && info.rem < 1 ? '#d1d5db' : '#bbf7d0' }} />
              <div style={{ height: 4, borderRadius: 2, flex: 1, background: info && info.rem < 2 ? '#d1d5db' : '#bbf7d0' }} />
            </div>
          </div>
        )
      ) : null}
    </div>
  );
}

export function VendorPage({ onLogout }) {
  const { vendor } = useAuth();
  const [month, setMonth] = useState(new Date(2026, 6, 1));
  const [sel, setSel] = useState(null);
  const [stype, setStype] = useState(null);
  const [myApps, setMyApps] = useState([]);
  const [confModal, setConfModal] = useState(null);
  const [canxModal, setCanxModal] = useState(null);
  const [toast, showToast] = useToast();
  const [tick, setTick] = useState(0);

  function refresh() {
    setMyApps(db.apps().filter(a => a.vid === vendor.vid));
    setTick(t => t + 1);
  }
  useEffect(() => { refresh(); }, []);

  const grade = GRADE[vendor.grade] || GRADE.silver;
  const ach = ACHIEVE[vendor.color] || ACHIEVE.orange;
  const canApply = vendor.color === 'green';

  function getOpenPeriod() {
    const go = db.sched().gradeOpen || {};
    return go[vendor.grade] || null;
  }
  const openPeriod = getOpenPeriod();
  const isInOpenPeriod = !openPeriod || !openPeriod.s || !openPeriod.e
    ? true
    : (new Date() >= new Date(openPeriod.s) && new Date() <= new Date(openPeriod.e));

  const y = month.getFullYear(), mo = month.getMonth();
  const firstDow = new Date(y, mo, 1).getDay();
  const daysInMo = new Date(y, mo + 1, 0).getDate();
  const days = Array.from({ length: daysInMo }, (_, i) => new Date(y, mo, i + 1));

  function getDay(date) {
    const ds = toDS(date);
    return (db.sched().slots || []).find(s => s.date === ds);
  }
  function isOpenPeriodOk() {
    const go = db.sched().gradeOpen || {};
    const period = go[vendor.grade];
    if (!period || !period.s || !period.e) return true;
    const now = new Date();
    return now >= new Date(period.s) && now <= new Date(period.e);
  }
  function isGradeForDate(date) {
    const day = getDay(date);
    return !!day && day.grades.includes(vendor.grade);
  }
  function isGradeOk(date) {
    return isGradeForDate(date) && isOpenPeriodOk();
  }
  function myForDate(date) {
    return myApps.filter(a => a.date === toDS(date));
  }

  function clickDay(date) {
    const day = getDay(date);
    if (!day) return;
    const ds = toDS(date);
    const mine = myApps.filter(a => a.date === ds);

    // 이미 신청 내역이 있으면 클릭해서 보기/취소 가능
    if (mine.length > 0) {
      setSel(ds); setStype(null);
      return;
    }

    // 새 신청: 약정 달성 + 오픈 기간 + 슬롯 여유 필요
    if (!canApply || !isGradeOk(date)) return;
    const info = slotInfo(ds);
    if (!info || info.full) return;

    setSel(ds); setStype(null);
  }

  // 선택된 날짜의 벤더 신청 내역
  const mineOnSel = sel ? myApps.filter(a => a.date === sel) : [];
  const hasHundredOnSel = mineOnSel.some(a => a.type === '100%');
  const fiftyCountOnSel = mineOnSel.filter(a => a.type === '50%').length;

  // 벤더 전체 슬롯 사용량 & 잔여
  const maxBudget = vendor.c1?.budget ?? 0;
  const usedBudget = myApps.reduce((n, a) => n + (a.type === '100%' ? 2 : 1), 0);
  const remainingBudget = maxBudget - usedBudget;

  const selInfo = sel ? slotInfo(sel) : null;

  // 선택 날짜에서 추가 가능 여부
  const canAdd100OnSel = !!selInfo?.ok100 && !hasHundredOnSel && fiftyCountOnSel === 0 && remainingBudget >= 2;
  const canAdd50OnSel  = !!selInfo?.ok50  && !hasHundredOnSel && fiftyCountOnSel < 2  && remainingBudget >= 1;
  const canAddMoreOnSel = canApply && isInOpenPeriod && (canAdd100OnSel || canAdd50OnSel);

  function applyBtn() {
    if (!sel || !stype) return;
    const info = slotInfo(sel);

    if (stype === '100%') {
      if (!info?.ok100) { showToast('100% 구좌 슬롯이 부족합니다.', true); return; }
      if (mineOnSel.length > 0) { showToast('해당 날짜에 이미 신청 내역이 있습니다.', true); return; }
      if (remainingBudget < 2) { showToast('C1 슬롯 한도를 초과했습니다.', true); return; }
    }
    if (stype === '50%') {
      if (!info?.ok50) { showToast('50% 구좌 슬롯이 부족합니다.', true); return; }
      if (hasHundredOnSel) { showToast('해당 날짜에 이미 100% 신청이 있습니다.', true); return; }
      if (fiftyCountOnSel >= 2) { showToast('해당 날짜 50% 구좌가 이미 2개 신청되었습니다.', true); return; }
      if (remainingBudget < 1) { showToast('C1 슬롯 한도를 초과했습니다.', true); return; }
    }
    setConfModal({ date: sel, type: stype });
  }

  function doApply() {
    const apps = db.apps();
    apps.push({ id: Date.now() + '', vid: vendor.vid, name: vendor.name, date: confModal.date, type: confModal.type, at: new Date().toISOString() });
    db.setApps(apps);
    setConfModal(null); setStype(null);
    refresh(); showToast('신청이 완료되었습니다!', false);
  }

  function doCancel(id) {
    db.setApps(db.apps().filter(a => a.id !== id));
    setCanxModal(null); refresh(); showToast('신청이 취소되었습니다.', false);
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{ width: 220, background: 'var(--surface)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh', flexShrink: 0 }}>
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px', marginBottom: 20 }}>
            <span style={{ width: 32, height: 32, background: 'var(--accent)', color: '#fff', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12 }}>CP</span>
            <span style={{ fontWeight: 700, fontSize: 15 }}>혜택 신청</span>
          </div>
          <div style={{ margin: '0 12px 20px', background: 'var(--bg)', borderRadius: 'var(--r)', padding: '14px 12px' }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 8 }}>{vendor.name}</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20, color: grade.c, background: grade.bg }}>{grade.label}</span>
              <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 20, color: ach.c, background: ach.bg }}>{ach.label}</span>
            </div>
            {!canApply && (
              <div style={{ marginTop: 10, background: 'var(--warnl)', color: 'var(--warn)', fontSize: 11, padding: '8px 10px', borderRadius: 6, lineHeight: 1.4 }}>
                ⚠️ 약정 미달성으로 신청이 제한됩니다
              </div>
            )}
          </div>
          <div style={{ padding: '0 12px' }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--t3)', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 8, padding: '0 4px' }}>신청 가능 혜택</div>
            <div style={{ padding: '9px 10px', borderRadius: 6, background: 'var(--al)', color: 'var(--accent)', fontWeight: 700, fontSize: 13, marginBottom: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>프리미엄 C1</span>
              {vendor.c1 && <span style={{ fontSize: 11, fontWeight: 600 }}>{remainingBudget}/{maxBudget}슬롯</span>}
            </div>
            {['골드박스 중단배너', 'ROS 배너', '쿠팡 Live', 'App Push'].map(n => (
              <div key={n} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 10px', color: 'var(--t3)', fontSize: 13 }}>
                <span>{n}</span>
                <span style={{ fontSize: 10, background: 'var(--s2)', color: 'var(--t3)', padding: '2px 6px', borderRadius: 20 }}>준비중</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ padding: '16px 16px 20px' }}>
          <button onClick={onLogout} style={{ width: '100%', padding: 9, borderRadius: 6, background: 'var(--s2)', color: 'var(--t2)', fontSize: 13, fontWeight: 500 }}>로그아웃</button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, overflowY: 'auto' }}>
        <div style={{ padding: 32, maxWidth: 960, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
            <div>
              <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>프리미엄 C1 신청</h1>
              <p style={{ color: 'var(--t2)', fontSize: 13 }}>희망 날짜를 선택하고 구좌 유형을 선택하세요</p>
            </div>
            {myApps.length > 0 && (
              <div style={{ background: 'var(--al)', borderRadius: 'var(--r)', padding: '8px 16px', fontSize: 13, fontWeight: 600, color: 'var(--accent)' }}>
                {myApps.length}건 신청됨 ({usedBudget}/{maxBudget}슬롯)
              </div>
            )}
          </div>

          {!canApply && (
            <div style={{ background: 'var(--warnl)', color: 'var(--warn)', padding: '12px 16px', borderRadius: 'var(--r)', marginBottom: 12, fontSize: 13, fontWeight: 500 }}>
              ⚠️ 약정 미달성 상태입니다. 신청이 불가능합니다.
            </div>
          )}
          {!isInOpenPeriod ? (
            <div style={{ background: 'var(--errl)', color: 'var(--err)', padding: '12px 16px', borderRadius: 'var(--r)', marginBottom: 12, fontSize: 13, fontWeight: 500 }}>
              {openPeriod && openPeriod.s
                ? `🔒 신청 기간이 아닙니다. (${openPeriod.s.replace('T', ' ')} ~ ${openPeriod.e.replace('T', ' ')})`
                : '🔒 신청 기간이 설정되지 않았습니다.'}
            </div>
          ) : (openPeriod && openPeriod.e ? (
            <div style={{ background: 'var(--okl)', color: 'var(--ok)', padding: '10px 16px', borderRadius: 'var(--r)', marginBottom: 12, fontSize: 12, fontWeight: 500 }}>
              ✅ 신청 가능 기간: {openPeriod.s.replace('T', ' ')} ~ {openPeriod.e.replace('T', ' ')}
            </div>
          ) : null)}

          <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
            {/* Calendar */}
            <div style={{ flex: 1, background: 'var(--surface)', borderRadius: 'var(--rl)', padding: 24, boxShadow: 'var(--sh)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <button onClick={() => setMonth(m => new Date(m.getFullYear(), m.getMonth() - 1, 1))} style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--s2)', fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>‹</button>
                <span style={{ fontWeight: 700, fontSize: 16 }}>{y}년 {mo + 1}월</span>
                <button onClick={() => setMonth(m => new Date(m.getFullYear(), m.getMonth() + 1, 1))} style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--s2)', fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>›</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 4 }}>
                {DOW.map((d, i) => (
                  <div key={d} style={{ textAlign: 'center', fontSize: 11, fontWeight: 600, paddingBottom: 8, color: i === 0 ? '#ef4444' : i === 6 ? '#3b82f6' : 'var(--t3)' }}>{d}</div>
                ))}
                {Array.from({ length: firstDow }).map((_, i) => <div key={'e' + i} />)}
                {days.map(date => (
                  <CalCell
                    key={toDS(date)}
                    date={date}
                    getDay={getDay}
                    isGradeOk={isGradeOk}
                    isGradeForDate={isGradeForDate}
                    myForDate={myForDate}
                    clickDay={clickDay}
                    sel={sel}
                    canApply={canApply}
                  />
                ))}
              </div>
              <div style={{ display: 'flex', gap: 16, marginTop: 16, flexWrap: 'wrap' }}>
                {[['#bfdbfe','100% 잔여'],['#bbf7d0','50% 잔여'],['#d1d5db','마감'],['var(--al)','신청완료']].map(([color, label]) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--t2)' }}>
                    <div style={{ width: 12, height: 12, borderRadius: 3, background: color, border: label === '신청완료' ? '1.5px solid var(--accent)' : 'none' }} />
                    {label}
                  </div>
                ))}
              </div>
            </div>

            {/* Right Panel */}
            <div style={{ width: 260, background: 'var(--surface)', borderRadius: 'var(--rl)', padding: 20, boxShadow: 'var(--sh)', flexShrink: 0 }}>
              {sel && selInfo ? (
                <div>
                  <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 16 }}>{fmtDate(sel)}</div>

                  {/* 전체 구좌 현황 */}
                  <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--r)', overflow: 'hidden', marginBottom: 16 }}>
                    <div style={{ background: 'var(--s2)', padding: '8px 12px', fontSize: 11, fontWeight: 600, color: 'var(--t2)', textTransform: 'uppercase', letterSpacing: '.04em' }}>구좌 현황</div>
                    <div style={{ padding: '10px 12px' }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--t2)', marginBottom: 6 }}>100% (2슬롯)</div>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {selInfo.apps.filter(a => a.type === '100%').length === 0
                          ? <span style={{ fontSize: 11, background: 'var(--okl)', color: 'var(--ok)', padding: '2px 8px', borderRadius: 20, fontWeight: 500 }}>비어있음</span>
                          : selInfo.apps.filter(a => a.type === '100%').map(a => <span key={a.id} style={{ fontSize: 11, background: 'var(--errl)', color: 'var(--err)', padding: '2px 8px', borderRadius: 20, fontWeight: 500 }}>{a.name}</span>)
                        }
                      </div>
                    </div>
                    <div style={{ height: 1, background: 'var(--border)' }} />
                    <div style={{ padding: '10px 12px' }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--t2)', marginBottom: 6 }}>50% x2 (각 1슬롯)</div>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {selInfo.apps.filter(a => a.type === '50%').length === 0
                          ? <span style={{ fontSize: 11, background: 'var(--okl)', color: 'var(--ok)', padding: '2px 8px', borderRadius: 20, fontWeight: 500 }}>비어있음</span>
                          : selInfo.apps.filter(a => a.type === '50%').map(a => <span key={a.id} style={{ fontSize: 11, background: 'var(--errl)', color: 'var(--err)', padding: '2px 8px', borderRadius: 20, fontWeight: 500 }}>{a.name}</span>)
                        }
                      </div>
                    </div>
                    <div style={{ height: 1, background: 'var(--border)' }} />
                    <div style={{ padding: '8px 12px', background: 'var(--bg)', display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                      <span style={{ color: 'var(--t2)' }}>잔여 슬롯</span>
                      <strong style={{ color: selInfo.rem === 0 ? 'var(--err)' : 'var(--ok)' }}>{selInfo.rem}/{selInfo.max}</strong>
                    </div>
                  </div>

                  {/* 나의 이 날짜 신청 내역 + 취소 */}
                  {mineOnSel.length > 0 && (
                    <div style={{ marginBottom: 16, background: 'var(--al)', borderRadius: 'var(--r)', padding: '10px 12px' }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '.04em' }}>나의 신청</div>
                      {mineOnSel.map(app => (
                        <div key={app.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderTop: '1px solid rgba(239,108,0,.15)' }}>
                          <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--accent)' }}>{app.type} 구좌</span>
                          <button
                            onClick={() => setCanxModal({ date: app.date, apps: [app] })}
                            style={{ fontSize: 11, color: 'var(--err)', background: 'var(--errl)', padding: '3px 10px', borderRadius: 20, fontWeight: 600 }}
                          >취소</button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* C1 잔여 슬롯 */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 14, padding: '6px 10px', background: 'var(--s2)', borderRadius: 6 }}>
                    <span style={{ color: 'var(--t2)' }}>나의 잔여 C1 슬롯</span>
                    <strong style={{ color: remainingBudget === 0 ? 'var(--err)' : 'var(--ok)' }}>{remainingBudget}/{maxBudget}</strong>
                  </div>

                  {/* 구좌 유형 선택 */}
                  {canAddMoreOnSel && (
                    <>
                      <div style={{ marginBottom: 16 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--t2)', marginBottom: 10 }}>구좌 유형 선택</div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          {canAdd100OnSel && (
                            <button onClick={() => setStype('100%')} style={{ flex: 1, padding: '12px 8px', borderRadius: 'var(--r)', textAlign: 'center', border: '2px solid ' + (stype === '100%' ? 'var(--accent)' : 'var(--border)'), background: stype === '100%' ? 'var(--al)' : '#fff' }}>
                              <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 2 }}>100%</div>
                              <div style={{ fontSize: 11, color: 'var(--t3)' }}>2슬롯</div>
                            </button>
                          )}
                          {canAdd50OnSel && (
                            <button onClick={() => setStype('50%')} style={{ flex: 1, padding: '12px 8px', borderRadius: 'var(--r)', textAlign: 'center', border: '2px solid ' + (stype === '50%' ? 'var(--accent)' : 'var(--border)'), background: stype === '50%' ? 'var(--al)' : '#fff' }}>
                              <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 2 }}>50%</div>
                              <div style={{ fontSize: 11, color: 'var(--t3)' }}>1슬롯</div>
                            </button>
                          )}
                        </div>
                      </div>
                      <button
                        disabled={!stype} onClick={applyBtn}
                        style={{ width: '100%', padding: 13, background: stype ? 'var(--accent)' : 'var(--border)', color: '#fff', borderRadius: 6, fontWeight: 700, fontSize: 14, marginBottom: 8, cursor: stype ? 'pointer' : 'not-allowed' }}
                      >신청하기</button>
                    </>
                  )}

                  <button onClick={() => { setSel(null); setStype(null); }} style={{ width: '100%', padding: 10, background: 'none', color: 'var(--t3)', borderRadius: 6, fontSize: 13 }}>선택 취소</button>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                  <div style={{ fontSize: 36, marginBottom: 12 }}>📅</div>
                  <div style={{ fontWeight: 600, marginBottom: 6 }}>날짜를 선택하세요</div>
                  <div style={{ fontSize: 11, color: 'var(--t3)', lineHeight: 1.6 }}>파란 막대: 100% 잔여<br />초록 막대: 50% 잔여</div>
                </div>
              )}

              {/* 전체 신청 현황 */}
              {myApps.length > 0 && (
                <div style={{ marginTop: 24, borderTop: '1px solid var(--border)', paddingTop: 16 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--t3)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '.05em' }}>나의 신청 현황</div>
                  {myApps.map(app => (
                    <div key={app.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{fmtDate(app.date)}</div>
                        <div style={{ fontSize: 11, color: 'var(--t2)' }}>{app.type} 구좌</div>
                      </div>
                      <button onClick={() => setCanxModal({ date: app.date, apps: [app] })} style={{ fontSize: 11, color: 'var(--err)', background: 'var(--errl)', padding: '4px 10px', borderRadius: 20, fontWeight: 600 }}>취소</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {confModal && (
        <Modal onClose={() => setConfModal(null)}>
          <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 20 }}>신청 확인</div>
          {[['날짜', fmtDate(confModal.date)], ['구좌', confModal.type], ['혜택', '프리미엄 C1']].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 14 }}>
              <span style={{ color: 'var(--t2)' }}>{k}</span>
              <strong>{v}</strong>
            </div>
          ))}
          <div style={{ background: 'var(--al)', color: 'var(--accent)', padding: '10px 12px', borderRadius: 6, fontSize: 12, margin: '16px 0' }}>신청 기간 내 취소 후 재신청이 가능합니다.</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setConfModal(null)} style={{ flex: 1, padding: 11, borderRadius: 6, background: 'var(--s2)', color: 'var(--t2)', fontWeight: 600, fontSize: 14 }}>취소</button>
            <button onClick={doApply} style={{ flex: 1, padding: 11, borderRadius: 6, background: 'var(--accent)', color: '#fff', fontWeight: 600, fontSize: 14 }}>신청 완료</button>
          </div>
        </Modal>
      )}

      {canxModal && (
        <Modal onClose={() => setCanxModal(null)}>
          <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 16 }}>신청 취소</div>
          {canxModal.apps.map(app => (
            <div key={app.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)', marginBottom: 8 }}>
              <div>
                <div style={{ fontWeight: 600 }}>{fmtDate(app.date)}</div>
                <div style={{ fontSize: 11, color: 'var(--t2)' }}>{app.type} 구좌</div>
              </div>
              <button onClick={() => doCancel(app.id)} style={{ padding: '8px 16px', borderRadius: 6, background: 'var(--accent)', color: '#fff', fontWeight: 600, fontSize: 14 }}>취소하기</button>
            </div>
          ))}
          <button onClick={() => setCanxModal(null)} style={{ width: '100%', marginTop: 8, padding: 11, borderRadius: 6, background: 'var(--s2)', color: 'var(--t2)', fontWeight: 600, fontSize: 14 }}>닫기</button>
        </Modal>
      )}

      {toast && <Toast msg={toast.msg} isErr={toast.isErr} />}
    </div>
  );
}
