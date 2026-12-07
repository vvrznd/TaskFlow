import { Link } from 'react-router-dom';
import ErrorState from '../components/ErrorState.jsx';
import LoadingState from '../components/LoadingState.jsx';
import StatCard from '../components/StatCard.jsx';
import TaskCard from '../components/TaskCard.jsx';

function isOverdue(task) {
  if (!task.dueDate || task.status === 'Готово') return false;
  const dueDate = new Date(`${String(task.dueDate).slice(0, 10)}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return !Number.isNaN(dueDate.getTime()) && dueDate < today;
}

export default function DashboardPage({
  tasks,
  stats,
  loading,
  error,
  onRetry,
  onCreateTask,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  const projectCount = new Set(tasks.map((task) => task.project).filter(Boolean)).size;
  const overdueCount = tasks.filter(isOverdue).length;

  if (loading) return <LoadingState message="Загрузка обзора TaskFlow..." />;
  if (error) return <ErrorState message={error} onRetry={onRetry} />;

  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">Планирование и контроль</p>
          <h1>Добро пожаловать в TaskFlow</h1>
          <p>Все учебные и личные задачи в одном месте.</p>
        </div>
        <button className="primary" onClick={onCreateTask}>＋ Новая задача</button>
      </header>

      <section className="stats" aria-label="Статистика задач">
        <StatCard label="Всего задач" value={stats?.total ?? tasks.length} note="Все записи" />
        <StatCard label="В работе" value={stats?.inProgress ?? 0} note="Активные задачи" />
        <StatCard label="Готово" value={stats?.done ?? 0} note="Завершённые задачи" />
        <StatCard label="Проектов" value={projectCount} note="Уникальные проекты" />
        <StatCard label="Просрочено" value={overdueCount} note="Требуют внимания" />
      </section>

      <section className="dashboard-tasks">
        <div className="section-heading">
          <h2>Последние задачи</h2>
          <Link to="/tasks">Все задачи</Link>
        </div>
        <div className="task-grid">
          {tasks.slice(0, 4).map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={onEdit}
              onDelete={onDelete}
              onStatus={onStatusChange}
            />
          ))}
        </div>
        {tasks.length === 0 && <p className="empty">Пока нет задач. Создайте первую задачу.</p>}
      </section>
    </>
  );
}
