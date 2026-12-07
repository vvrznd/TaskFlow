import { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Sidebar from './components/Sidebar.jsx';
import TaskForm from './components/TaskForm.jsx';
import LoadingState from './components/LoadingState.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import TasksPage from './pages/TasksPage.jsx';
import TaskDetailsPage from './pages/TaskDetailsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import { LoginPage, RegisterPage } from './pages/AuthPages.jsx';
import { getCurrentUser, logoutUser } from './api/authApi.js';
import { createTask, deleteTask, getStats, getTasks, updateTask } from './api/tasksApi.js';

function AppLayout({ user, onLogout, children, form, onSave, onCancel }) {
  return (
    <div className="layout">
      <Sidebar user={user} onLogout={onLogout} />
      <main className="main">{children}</main>
      {form && (
        <div className="modal-backdrop">
          <TaskForm task={form.id ? form : null} onSave={onSave} onCancel={onCancel} />
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoadingTasks(true);
    setError('');
    try {
      const [taskRows, taskStats] = await Promise.all([getTasks(), getStats()]);
      setTasks(taskRows);
      setStats(taskStats);
    } catch (requestError) {
      setError(requestError.message);
      throw requestError;
    } finally {
      setLoadingTasks(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (user) {
      refresh().catch(() => {});
    } else {
      setTasks([]);
      setStats(null);
    }
  }, [user, refresh]);

  async function saveTask(data) {
    try {
      if (form?.id) {
        await updateTask(form.id, data);
      } else {
        await createTask(data);
      }
      setForm(null);
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function removeTask(id) {
    if (!window.confirm('Удалить задачу?')) return;
    try {
      await deleteTask(id);
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function changeTaskStatus(id, status) {
    try {
      await updateTask(id, { status });
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function logout() {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      setTasks([]);
      setStats(null);
    }
  }

  if (checkingSession) return <LoadingState message="Проверка сессии TaskFlow..." />;

  const pageLayout = (content) => (
    <AppLayout
      user={user}
      onLogout={logout}
      form={form}
      onSave={saveTask}
      onCancel={() => setForm(null)}
    >
      {content}
    </AppLayout>
  );

  const protectedPage = (content) => (
    <ProtectedRoute user={user}>{pageLayout(content)}</ProtectedRoute>
  );

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/" replace /> : <LoginPage onAuthenticated={setUser} />}
      />
      <Route
        path="/register"
        element={user ? <Navigate to="/" replace /> : <RegisterPage onAuthenticated={setUser} />}
      />
      <Route
        path="/"
        element={protectedPage(
          <DashboardPage
            tasks={tasks}
            stats={stats}
            loading={loadingTasks}
            error={error}
            onRetry={() => refresh().catch(() => {})}
            onCreateTask={() => setForm({})}
            onEdit={setForm}
            onDelete={removeTask}
            onStatusChange={changeTaskStatus}
          />,
        )}
      />
      <Route
        path="/tasks"
        element={protectedPage(
          <TasksPage
            tasks={tasks}
            loading={loadingTasks}
            error={error}
            onRetry={() => refresh().catch(() => {})}
            onCreateTask={() => setForm({})}
            onEdit={setForm}
            onDelete={removeTask}
            onStatusChange={changeTaskStatus}
          />,
        )}
      />
      <Route path="/tasks/:id" element={protectedPage(<TaskDetailsPage />)} />
      <Route path="/profile" element={protectedPage(<ProfilePage user={user} />)} />
      <Route path="*" element={protectedPage(<NotFoundPage />)} />
    </Routes>
  );
}
