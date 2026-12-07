import { useMemo, useState } from 'react';
import ErrorState from '../components/ErrorState.jsx';
import Header from '../components/Header.jsx';
import LoadingState from '../components/LoadingState.jsx';
import TaskCard from '../components/TaskCard.jsx';
import TaskToolbar from '../components/TaskToolbar.jsx';

export default function TasksPage({
  tasks,
  loading,
  error,
  onRetry,
  onCreateTask,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Все');
  const [priorityFilter, setPriorityFilter] = useState('Все');

  const filteredTasks = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return tasks.filter((task) => {
      const searchableText = `${task.title} ${task.description || ''} ${task.project}`.toLowerCase();
      const matchesSearch = searchableText.includes(normalizedSearch);
      const matchesStatus = statusFilter === 'Все' || task.status === statusFilter;
      const matchesPriority = priorityFilter === 'Все' || task.priority === priorityFilter;
      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tasks, search, statusFilter, priorityFilter]);

  function resetFilters() {
    setSearch('');
    setStatusFilter('Все');
    setPriorityFilter('Все');
  }

  if (loading) return <LoadingState message="Загрузка задач..." />;
  if (error) return <ErrorState message={error} onRetry={onRetry} />;

  return (
    <section>
      <Header onCreateTask={onCreateTask} />
      <TaskToolbar
        search={search}
        statusFilter={statusFilter}
        priorityFilter={priorityFilter}
        onSearchChange={setSearch}
        onStatusFilterChange={setStatusFilter}
        onPriorityFilterChange={setPriorityFilter}
        onReset={resetFilters}
        onRefresh={onRetry}
      />
      <p className="result-count">Найдено задач: {filteredTasks.length}</p>
      <div className="task-grid">
        {filteredTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onEdit={onEdit}
            onDelete={onDelete}
            onStatus={onStatusChange}
          />
        ))}
      </div>
      {filteredTasks.length === 0 && <p className="empty">Задачи не найдены.</p>}
    </section>
  );
}
