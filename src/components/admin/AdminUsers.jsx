import { useState, useEffect } from 'react';
import { db } from '../../db';
import { ASec, ASubT, ATable, TD, AB, SBadge } from './shared';

export function AdminUsers() {
  const [users, setU] = useState([]);
  const r = () => setU(db.users());
  useEffect(() => { r(); }, []);
  const upd = (id, status) => { db.setUsers(db.users().map(u => u.id === id ? { ...u, status } : u)); r(); };
  const pending = users.filter(u => u.status === 'pending' && u.role === 'vendor');
  const rest = users.filter(u => u.status !== 'pending' && u.role === 'vendor');

  return (
    <ASec title="회원 관리">
      {pending.length > 0 && (
        <div>
          <ASubT>승인 대기 ({pending.length})</ASubT>
          <ATable cols={['아이디', '업체명', '상태', '처리']}>
            {pending.map(u => (
              <tr key={u.id}>
                <TD>{u.id}</TD>
                <TD>{u.name || '-'}</TD>
                <TD><SBadge s="pending" /></TD>
                <TD>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <AB c="success" onClick={() => upd(u.id, 'approved')}>승인</AB>
                    <AB c="danger"  onClick={() => upd(u.id, 'rejected')}>거절</AB>
                  </div>
                </TD>
              </tr>
            ))}
          </ATable>
        </div>
      )}
      <ASubT mt={pending.length > 0 ? 24 : 0}>전체 벤더 계정</ASubT>
      <ATable cols={['아이디', '업체명', '상태', '처리']}>
        {rest.map(u => (
          <tr key={u.id}>
            <TD>{u.id}</TD>
            <TD>{u.name || u.id}</TD>
            <TD><SBadge s={u.status} /></TD>
            <TD>{u.status !== 'approved' && <AB c="success" onClick={() => upd(u.id, 'approved')}>승인</AB>}</TD>
          </tr>
        ))}
      </ATable>
    </ASec>
  );
}
