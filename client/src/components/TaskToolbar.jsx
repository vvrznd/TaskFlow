export default function TaskToolbar({search,statusFilter,onSearchChange,onStatusFilterChange}) {
 return <div className="toolbar">
  <input aria-label="Поиск задач" placeholder="Поиск по названию или проекту" value={search} onChange={e=>onSearchChange(e.target.value)}/>
  <select aria-label="Фильтр по статусу" value={statusFilter} onChange={e=>onStatusFilterChange(e.target.value)}>
   <option>Все</option><option>Нужно сделать</option><option>В работе</option><option>Готово</option>
  </select>
 </div>;
}
