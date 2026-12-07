export default function Header({ onCreateTask }) {
  return (
    <header className="page-header">
      <div>
        <p className="eyebrow">Планирование и контроль</p>
        <h1>Мои задачи</h1>
        <p>Создавайте и отслеживайте свои задачи.</p>
      </div>
      <button className="primary" onClick={onCreateTask}>＋ Новая задача</button>
    </header>
  );
}
