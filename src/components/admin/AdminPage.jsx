import { useState } from 'react';
import { AdminUsers } from './AdminUsers';
import { AdminVendors } from './AdminVendors';
import { AdminSchedule } from './AdminSchedule';
import { AdminApps } from './AdminApps';

const TABS = ['회원 관리', '벤더 관리', '일정 관리', '신청 현황'];
const PANELS = [AdminUsers, AdminVendors, AdminSchedule, AdminApps];

export function AdminPage({ onLogout }) {
  const [tab, setTab] = useState(0);
  const Panel = PANELS[tab];

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{ width: 200, background: 'var(--surface)', borderRight: '1px solid var(--border)', padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: 4, position: 'sticky', top: 0, height: '100vh' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24, padding: '0 8px' }}>
          <span style={{ width: 32, height: 32, background: 'var(--accent)', color: '#fff', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12 }}>CP</span>
          <span style={{ fontWeight: 700, fontSize: 15 }}>관리자</span>
        </div>
        {TABS.map((t, i) => (
          <button key={t} onClick={() => setTab(i)} style={{ width: '100%', padding: '9px 12px', borderRadius: 6, background: tab === i ? 'var(--al)' : 'none', color: tab === i ? 'var(--accent)' : 'var(--t2)', fontWeight: tab === i ? 700 : 500, fontSize: 13, textAlign: 'left' }}>{t}</button>
        ))}
        <button onClick={onLogout} style={{ marginTop: 'auto', width: '100%', padding: '9px 12px', borderRadius: 6, background: 'var(--s2)', color: 'var(--t3)', fontSize: 13, textAlign: 'left' }}>로그아웃</button>
      </aside>
      <main style={{ flex: 1, overflowY: 'auto', background: 'var(--bg)' }}>
        <Panel />
      </main>
    </div>
  );
}
