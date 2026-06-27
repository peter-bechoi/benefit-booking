import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../db';

const inp = { border: '1.5px solid var(--border)', borderRadius: 'var(--r)', padding: '10px 12px', fontSize: 14, width: '100%', background: '#fff' };
const sub = { background: 'var(--accent)', color: '#fff', width: '100%', padding: 12, borderRadius: 'var(--r)', fontWeight: 700, fontSize: 14, marginTop: 4 };

export function LoginPage({ onDone }) {
  const { login } = useAuth();
  const [tab, setTab] = useState('login');
  const [form, setForm] = useState({ id: '', pw: '', name: '' });
  const [err, setErr] = useState('');
  const [ok, setOk] = useState(false);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  function doLogin(e) {
    e.preventDefault(); setErr('');
    const r = login(form.id, form.pw);
    if (r.ok) onDone(); else setErr(r.msg);
  }

  function doRegister(e) {
    e.preventDefault(); setErr('');
    const users = db.users();
    if (users.find(u => u.id === form.id)) { setErr('이미 사용 중인 아이디입니다.'); return; }
    users.push({ id: form.id, pw: form.pw, role: 'vendor', vid: null, name: form.name, status: 'pending' });
    db.setUsers(users);
    setOk(true);
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,#f7f8fa,#e2e8f0)', padding: 16 }}>
      <div style={{ background: '#fff', borderRadius: 'var(--rl)', boxShadow: 'var(--shl)', padding: '40px 36px', width: '100%', maxWidth: 400 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
          <span style={{ width: 44, height: 44, background: 'var(--accent)', color: '#fff', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 15 }}>CP</span>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>혜택 신청 시스템</div>
            <div style={{ fontSize: 11, color: 'var(--t3)', marginTop: 2 }}>Coupang Advertising Benefits</div>
          </div>
        </div>

        <div style={{ display: 'flex', borderBottom: '2px solid var(--border)', marginBottom: 24 }}>
          {['login', 'register'].map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setErr(''); setOk(false); }}
              style={{
                flex: 1, padding: '10px 0', background: 'none',
                color: tab === t ? 'var(--accent)' : 'var(--t2)',
                fontWeight: tab === t ? 700 : 500, fontSize: 14,
                borderBottom: tab === t ? '2px solid var(--accent)' : '2px solid transparent', marginBottom: -2,
              }}
            >
              {t === 'login' ? '로그인' : '회원가입'}
            </button>
          ))}
        </div>

        {tab === 'login' ? (
          <form onSubmit={doLogin} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--t2)', display: 'block', marginBottom: 5 }}>아이디</label>
              <input style={inp} value={form.id} placeholder="아이디" onChange={set('id')} required />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--t2)', display: 'block', marginBottom: 5 }}>비밀번호</label>
              <input style={inp} type="password" value={form.pw} placeholder="비밀번호" onChange={set('pw')} required />
            </div>
            {err && <div style={{ background: 'var(--errl)', color: 'var(--err)', padding: '10px 12px', borderRadius: 'var(--r)', fontSize: 13 }}>{err}</div>}
            <button type="submit" style={sub}>로그인</button>
            <div style={{ fontSize: 11, color: 'var(--t3)', textAlign: 'center', lineHeight: 1.7 }}>
              테스트: admin/admin1234 | test1/1234 | test2/1234
            </div>
          </form>
        ) : ok ? (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>가입 신청 완료</div>
            <div style={{ color: 'var(--t2)', fontSize: 13 }}>관리자 승인 후 로그인이 가능합니다.</div>
            <button onClick={() => { setTab('login'); setOk(false); }} style={{ ...sub, marginTop: 20 }}>로그인으로 이동</button>
          </div>
        ) : (
          <form onSubmit={doRegister} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--t2)', display: 'block', marginBottom: 5 }}>업체명</label>
              <input style={inp} value={form.name} placeholder="업체명" onChange={set('name')} required />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--t2)', display: 'block', marginBottom: 5 }}>아이디</label>
              <input style={inp} value={form.id} placeholder="아이디" onChange={set('id')} required />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--t2)', display: 'block', marginBottom: 5 }}>비밀번호</label>
              <input style={inp} type="password" value={form.pw} placeholder="비밀번호" onChange={set('pw')} required />
            </div>
            {err && <div style={{ background: 'var(--errl)', color: 'var(--err)', padding: '10px 12px', borderRadius: 'var(--r)', fontSize: 13 }}>{err}</div>}
            <button type="submit" style={sub}>가입 신청</button>
          </form>
        )}
      </div>
    </div>
  );
}
