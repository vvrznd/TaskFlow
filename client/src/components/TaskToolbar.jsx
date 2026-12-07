export default function TaskToolbar({
  search,
  statusFilter,
  priorityFilter,
  onSearchChange,
  onStatusFilterChange,
  onPriorityFilterChange,
  onReset,
  onRefresh,
}) {
  return (
    <div className="toolbar">
      <input
        aria-label="Поиск задач"
        placeholder="Поиск по названию, описанию или проекту"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
      />
      <select
        aria-label="Фильтр по статусу"
        value={statusFilter}
        onChange={(event) => onStatusFilterChange(event.target.value)}
      >
        <option>Все</option>
        <option>Нужно сделать</option>
        <option>В работе</option>
        <option>Готово</option>
      </select>
      <select
        aria-label="Фильтр по приоритету"
        value={priorityFilter}
        onChange={(event) => onPriorityFilterChange(event.target.value)}
      >
        <option>Все</option>
        <option>Низкий</option>
        <option>Средний</option>
        <option>Высокий</option>
      </select>
      <button className="secondary" type="button" onClick={onReset}>
        Сбросить
      </button>
      <button className="secondary" type="button" onClick={onRefresh}>
        Обновить
      </button>
    </div>
  );
}
