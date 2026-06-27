import { useState, useEffect, useContext, createContext } from 'react';
import { db } from '../db';

const AC = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [vendor, setVendor] = useState(null);

  useEffect(() => {
    const s = sessionStorage.getItem('bb_sess');
    if (s) {
      const p = JSON.parse(s);
      setUser(p.u);
      setVendor(p.v);
    }
  }, []);

  function login(id, pw) {
    const u = db.users().find(x => x.id === id && x.pw === pw);
    if (!u) return { ok: false, msg: '아이디 또는 비밀번호가 올바르지 않습니다.' };
    if (u.status === 'pending') return { ok: false, msg: '관리자 승인 대기 중입니다.' };
    if (u.status === 'rejected') return { ok: false, msg: '가입이 거절되었습니다.' };
    const v = u.vid ? db.vendors().find(x => x.vid === u.vid) : null;
    setUser(u); setVendor(v);
    sessionStorage.setItem('bb_sess', JSON.stringify({ u, v }));
    return { ok: true };
  }

  function logout() {
    setUser(null); setVendor(null);
    sessionStorage.removeItem('bb_sess');
  }

  return <AC.Provider value={{ user, vendor, login, logout }}>{children}</AC.Provider>;
}

export function useAuth() { return useContext(AC); }
