import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoginPage } from './components/auth/LoginPage';
import { VendorPage } from './components/vendor/VendorPage';
import { AdminPage } from './components/admin/AdminPage';
import { initDB } from './db';

initDB();

function AppContent() {
  const { user, logout } = useAuth();
  const [, rerender] = useState(0);

  if (!user) return <LoginPage onDone={() => rerender(n => n + 1)} />;
  if (user.role === 'admin') return <AdminPage onLogout={() => { logout(); rerender(n => n + 1); }} />;
  return <VendorPage onLogout={() => { logout(); rerender(n => n + 1); }} />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
