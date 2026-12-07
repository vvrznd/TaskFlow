import { useEffect, useState } from 'react';
import { getCurrentUser } from '../api/authApi.js';
import { getStats } from '../api/tasksApi.js';
import ErrorState from '../components/ErrorState.jsx';
import LoadingState from '../components/LoadingState.jsx';

export default function ProfilePage({ user }) {
  const [profile, setProfile] = useState(user);
  const [stats, setStats] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getStats()
      .then((data) => { if (active) setStats(data); })
      .catch((requestError) => { if (active) setError(requestError.message); });
    return () => { active = false; };
  }, []);

  async function refresh() {
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const [updatedProfile, updatedStats] = await Promise.all([
        getCurrentUser(),
        getStats(),
      ]);
      setProfile(updatedProfile);
      setStats(updatedStats);
      setMessage('Данные обновлены');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel profile-panel">
      <h1>Личный кабинет</h1>
      <p><b>Имя:</b> {profile.name}</p>
      <p><b>Email:</b> {profile.email}</p>
      <p><b>Дата регистрации:</b> {new Date(profile.createdAt).toLocaleDateString('ru-RU')}</p>
      <p><b>Всего задач:</b> {profile.taskCount}</p>
      <button className="primary" onClick={refresh} disabled={loading}>
        {loading ? 'Обновление...' : 'Обновить данные'}
      </button>
      {message && <p className="success-message" role="status">{message}</p>}
      {error && <ErrorState message={error} onRetry={refresh} />}
      {loading && <LoadingState message="Обновление профиля..." />}
      {stats && (
        <div className="stats profile-stats">
          <div className="statCard"><span>Всего задач</span><strong>{stats.total}</strong><small>Все записи</small></div>
          <div className="statCard"><span>В работе</span><strong>{stats.inProgress}</strong><small>Активные задачи</small></div>
          <div className="statCard"><span>Готово</span><strong>{stats.done}</strong><small>Завершённые задачи</small></div>
        </div>
      )}
    </section>
  );
}
