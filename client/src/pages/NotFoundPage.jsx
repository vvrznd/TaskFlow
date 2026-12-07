import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="not-found-card">
      <p className="eyebrow">404</p>
      <h1>Страница не найдена</h1>
      <p>Проверьте адрес или вернитесь к списку задач.</p>
      <Link className="primary link-button" to="/tasks">Открыть задачи</Link>
    </section>
  );
}
