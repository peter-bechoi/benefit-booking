import { useState, useEffect } from 'react';
import { db, slotInfo } from '../../db';
import { GRADE } from '../../constants';
import { fmtDate, fmtDT } from '../../utils';
import { ASec, ATable, TD, AB } from './shared';

function exportCSV(apps, vendors) {
  const vendorMap = Object.fromEntries(vendors.map(v => [v.vid, v]));
  const rows = [
    ['업체명', '등급', '신청날짜', '구좌유형', '슬롯수', '신청일시'],
    ...apps
      .slice()
      .sort((a, b) => a.vid.localeCompare(b.vid) || a.date.localeCompare(b.date))
      .map(a => {
        const v = vendorMap[a.vid];
        const grade = v ? (GRADE[v.grade]?.label ?? v.grade) : '';
        const slots = a.type === '100%' ? 2 : 1;
        return [a.name, grade, a.date, a.type, slots, fmtDT(a.at)];
      }),
  ];

  const csv = '﻿' + rows.map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `신청현황_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminApps() {
  const [apps, setA] = useState([]);
  const [vendors, setVendors] = useState([]);
  const r = () => { setA(db.apps()); setVendors(db.vendors()); };
  useEffect(() => { r(); }, []);

  const cancel = id => { db.setApps(db.apps().filter(a => a.id !== id)); r(); };

  const byVendor = apps.reduce((acc, a) => {
    acc[a.vid] = acc[a.vid] || [];
    acc[a.vid].push(a);
    return acc;
  }, {});

  const vendorOrder = vendors.map(v => v.vid);
  const sortedVids = Object.keys(byVendor).sort((a, b) => vendorOrder.indexOf(a) - vendorOrder.indexOf(b));
  const slotCnt = arr => arr.reduce((n, a) => n + (a.type === '100%' ? 2 : 1), 0);

  return (
    <div style={{ padding: 32 }}>
      {/* 헤더: 제목 + 엑셀 다운로드 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>신청 현황</h1>
        <button
          onClick={() => exportCSV(apps, vendors)}
          disabled={apps.length === 0}
          style={{
            display: 'flex', alignItems: 'center', gap: 7,
            padding: '8px 18px', borderRadius: 'var(--r)', fontSize: 13, fontWeight: 700,
            background: apps.length > 0 ? '#16a34a' : 'var(--border)',
            color: '#fff', cursor: apps.length > 0 ? 'pointer' : 'not-allowed',
            transition: 'background .15s',
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          엑셀 다운로드
        </button>
      </div>

      {sortedVids.length === 0 ? (
        <div style={{ color: 'var(--t3)', padding: 24 }}>신청 내역이 없습니다.</div>
      ) : (
        sortedVids.map(vid => {
          const vendorApps = byVendor[vid].slice().sort((a, b) => a.date.localeCompare(b.date));
          const vendor = vendors.find(v => v.vid === vid);
          const grade = vendor ? (GRADE[vendor.grade] || GRADE.silver) : null;
          const usedSlots = slotCnt(vendorApps);
          const maxSlots = vendor?.c1?.budget ?? 0;

          return (
            <div key={vid} style={{ marginBottom: 32 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <span style={{ fontWeight: 700, fontSize: 15 }}>{vendorApps[0]?.name ?? vid}</span>
                {grade && (
                  <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20, background: grade.bg, color: grade.c }}>
                    {grade.label}
                  </span>
                )}
                <span style={{ fontSize: 12, color: 'var(--t2)', marginLeft: 'auto' }}>
                  C1 슬롯 사용: <strong style={{ color: usedSlots === maxSlots ? 'var(--err)' : 'var(--text)' }}>{usedSlots}/{maxSlots}</strong>
                </span>
              </div>

              <div style={{ display: 'flex', gap: 4, marginBottom: 12 }}>
                {Array.from({ length: Math.max(maxSlots, 1) }).map((_, i) => (
                  <div key={i} style={{ flex: 1, height: 8, borderRadius: 4, background: usedSlots > i ? 'var(--accent)' : 'var(--border)' }} />
                ))}
              </div>

              <ATable cols={['날짜', '구좌', '날짜 슬롯 현황', '신청일시', '취소']}>
                {vendorApps.map(app => {
                  const info = slotInfo(app.date);
                  const dayMax = info?.max ?? 4;
                  const dayUsed = info?.used ?? 0;
                  return (
                    <tr key={app.id}>
                      <TD><strong>{fmtDate(app.date)}</strong></TD>
                      <TD>
                        <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: app.type === '100%' ? '#dbeafe' : '#dcfce7', color: app.type === '100%' ? '#1d4ed8' : '#15803d' }}>
                          {app.type}
                        </span>
                      </TD>
                      <TD>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ display: 'flex', gap: 2 }}>
                            {Array.from({ length: dayMax }).map((_, i) => (
                              <div key={i} style={{ width: 14, height: 6, borderRadius: 2, background: dayUsed > i ? 'var(--accent)' : 'var(--border)' }} />
                            ))}
                          </div>
                          <span style={{ fontSize: 11, color: 'var(--t2)' }}>{dayUsed}/{dayMax}</span>
                        </div>
                      </TD>
                      <TD style={{ fontSize: 11, color: 'var(--t2)' }}>{fmtDT(app.at)}</TD>
                      <TD><AB c="danger" onClick={() => cancel(app.id)}>취소</AB></TD>
                    </tr>
                  );
                })}
              </ATable>
            </div>
          );
        })
      )}
    </div>
  );
}
