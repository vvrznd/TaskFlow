import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ErrorState from '../components/ErrorState.jsx';
import LoadingState from '../components/LoadingState.jsx';
import { getTask } from '../api/tasksApi.js';

export default function TaskDetailsPage() {
  const { id } = useParams();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    getTask(id)
      .then((data) => {
        if (active) setTask(data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [id]);

  if (loading) return <LoadingState message="Загрузка задачи..." />;
  if (error) return <ErrorState message={error} />;

  return (
    <section className="panel task-details">
      <Link to="/tasks">← К списку задач</Link>
      <h1>{task.title}</h1>
      <p>{task.description || 'Описание не добавлено'}</p>
      <dl>
        <div><dt>Проект</dt><dd>{task.project}</dd></div>
        <div><dt>Статус</dt><dd>{task.status}</dd></div>
        <div><dt>Приоритет</dt><dd>{task.priority}</dd></div>
        <div><dt>Срок</dt><dd>{task.dueDate ? String(task.dueDate).slice(0, 10) : 'Не указан'}</dd></div>
      </dl>
    </section>
  );
}
