export default function TaskCard({task,onEdit,onDelete,onStatusChange}) {
 return <article className="taskCard">
  <div className="taskTop"><span className={'priority '+task.priority.toLowerCase()}>{task.priority}</span><span>{task.project}</span></div>
  <h3>{task.title}</h3><div className="taskMeta"><span>{task.dueDate||'Без срока'}</span>
   <select aria-label="Статус задачи" value={task.status} onChange={e=>onStatusChange(task.id,e.target.value)}><option>Нужно сделать</option><option>В работе</option><option>Готово</option></select>
  </div><div className="actions"><button onClick={()=>onEdit(task)}>Изменить</button><button onClick={()=>onDelete(task.id)}>Удалить</button></div>
 </article>;
}
