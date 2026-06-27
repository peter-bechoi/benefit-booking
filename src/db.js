import { USERS0, VENDORS0, SCHED0 } from './data/initialData';

export function initDB() {
  if (localStorage.getItem('bb_ver') !== '5') {
    localStorage.setItem('bb_u', JSON.stringify(USERS0));
    localStorage.setItem('bb_v', JSON.stringify(VENDORS0));
    localStorage.setItem('bb_s', JSON.stringify(SCHED0));
    localStorage.setItem('bb_a', JSON.stringify([]));
    localStorage.setItem('bb_ver', '5');
  }
}

export const db = {
  users: () => JSON.parse(localStorage.getItem('bb_u') || '[]'),
  setUsers: v => localStorage.setItem('bb_u', JSON.stringify(v)),
  vendors: () => JSON.parse(localStorage.getItem('bb_v') || '[]'),
  setVendors: v => localStorage.setItem('bb_v', JSON.stringify(v)),
  sched: () => JSON.parse(localStorage.getItem('bb_s') || '{}'),
  setSched: v => localStorage.setItem('bb_s', JSON.stringify(v)),
  apps: () => JSON.parse(localStorage.getItem('bb_a') || '[]'),
  setApps: v => localStorage.setItem('bb_a', JSON.stringify(v)),
};

export function slotInfo(date) {
  const s = db.sched();
  const day = (s.slots || []).find(x => x.date === date);
  if (!day) return null;
  const max = day.max || 4;
  const apps = db.apps().filter(a => a.date === date);
  const used = apps.reduce((n, a) => n + (a.type === '100%' ? 2 : 1), 0);
  return { max, used, rem: max - used, full: used >= max, ok100: max - used >= 2, ok50: max - used >= 1, apps };
}
