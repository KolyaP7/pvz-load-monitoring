import './App.css';
import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useMatch, useNavigate } from 'react-router';
import { SessionContext } from './data/SessionContext.ts';
import type { DashboardData } from './data/dashboard.ts';
import DashboardPage from './pages/DashboardPage.tsx';
import ProfilePage from './pages/ProfilePage.tsx';
import SettingsPage from './pages/SettingsPage.tsx';
import AnalyticsPage from './pages/AnalyticsPage.tsx';
import NotificationsPage from './pages/NotificationsPage.tsx';
import OperationsPage from './pages/OperationsPage.tsx';
import OperationPage from './pages/OperationPage.tsx';
import PvzPage from './pages/PvzPage.tsx';
import LoginPage from './pages/LoginPage.tsx';

const currentYear = new Date().getFullYear();

export default function App() {
  return <>
    <ApplicationRoutes />
    <footer className="app-footer">
      <span>
        <svg width="20" height="16" viewBox="0 0 38 30" aria-hidden="true">
          <use href="/svg/logo.svg#pvz-logo" />
        </svg>
        PVZ analytics © {currentYear}
      </span>
      <button type="button" onClick={() => window.scrollTo(0, 0)}>
        Наверх
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor"
          strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 13V3m-5 5 5-5 5 5" />
        </svg>
      </button>
    </footer>
  </>;
}

function ApplicationRoutes() {
  const [data, setData] = useState<DashboardData | null>();
  const [connectionError, setConnectionError] = useState(false);
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [logoutError, setLogoutError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const operationPath = '/operations/:operationId';
  const openingOperation = useMatch('/operations/*');

  useEffect(() => {
    const controller = new AbortController();
    async function restoreSession() {
      try {
        const response = await fetch('/api/dashboard', { signal: controller.signal, cache: 'no-store' });
        if (response.status === 401) {
          setData(null);
        } else if (response.ok) {
          setData(await response.json() as DashboardData);
        } else {
          throw new Error('Dashboard unavailable');
        }
      } catch {
        if (!controller.signal.aborted) setConnectionError(true);
      }
    }
    void restoreSession();
    return () => controller.abort();
  }, []);

  async function handleSubmit() {
    setLoginError('');
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, password }),
      });
      if (response.ok) {
        setData(await response.json() as DashboardData);
        setPassword('');
        if (!openingOperation) navigate('/', { replace: true });
      } else {
        setLoginError(response.status === 401 ? 'Неверный логин или пароль'
          : response.status === 400 ? 'Проверьте логин и пароль' : 'Сервис входа недоступен');
      }
    } catch {
      setLoginError('Сервис входа недоступен');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleLogout() {
    setLogoutError(false);
    try {
      const response = await fetch('/api/logout', { method: 'POST' });
      if (!response.ok) throw new Error('Logout failed');
      setData(null);
      setLogin('');
      navigate('/login', { replace: true });
    } catch {
      setLogoutError(true);
    }
  }

  async function setNotificationRead(id: number, read: boolean) {
    const userId = data?.user.id;
    const response = await fetch(`/api/notifications/${id}/read`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ read }),
    });
    if (!response.ok) throw new Error('Could not update notification status');

    const { readAt } = await response.json() as { readAt: string | null };
    setData(current => current && current.user.id === userId ? {
      ...current,
      notifications: current.notifications.map(notice => notice.id === id ? { ...notice, readAt } : notice),
    } : current);
  }

  if (connectionError) return <main><p role="alert">Сервис данных недоступен.</p>
    <button type="button" onClick={() => window.location.reload()}>Повторить</button></main>;
  if (data === undefined) return <main><p role="status">Загружаем данные…</p></main>;
  if (!data) {
    const loginPage = <LoginPage login={login} password={password} setLogin={setLogin}
      setPassword={setPassword} handleSubmit={handleSubmit} error={loginError} isSubmitting={isSubmitting} />;
    return <Routes>
      <Route path="/login" element={loginPage} />
      <Route path="/operations/*" element={loginPage} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>;
  }

  return <SessionContext.Provider value={{ data, logout: handleLogout, setNotificationRead }}>
      {logoutError && <p role="alert">Не удалось выйти. Попробуйте ещё раз.</p>}
      <Routes>
        <Route index element={<DashboardPage data={data} />} />
        <Route path="/analytics" element={<AnalyticsPage data={data} />} />
        <Route path="/operations" element={<OperationsPage data={data} />} />
        <Route path="/operations/pvz/:pvzCode" element={<OperationsPage data={data} />} />
        <Route path={operationPath} element={<OperationPage data={data} />} />
        <Route path="/notifications" element={<NotificationsPage data={data} />} />
        <Route path="/profile" element={<ProfilePage data={data} />} />
        <Route path="/settings" element={<SettingsPage data={data} onImported={updated =>
          setData(current => current?.user.id === updated.user.id ? updated : current)} />} />
        <Route path="/pvz" element={<PvzPage data={data} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
  </SessionContext.Provider>;
}
