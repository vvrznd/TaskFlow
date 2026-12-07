import {Link} from 'react-router-dom';
export default function TaskCard({task,onEdit,onDelete,onStatusChange}) {
 return <article className="taskCard"><div className="taskTop"><span>{task.priority}</span><span>{task.project}</span></div>
  <h3><Link to={`/tasks/${task.id}`}>{task.title}</Link></h3><p>{task.description||'Описание не добавлено'}</p>
  <div className="taskMeta"><span>{task.dueDate||'Без срока'}</span><select aria-label="Статус задачи" value={task.status} onChange={e=>onStatusChange(task.id,e.target.value)}><option>Нужно сделать</option><option>В работе</option><option>Готово</option></select></div>
  <div className="actions"><button onClick={()=>onEdit(task)}>Изменить</button><button onClick={()=>onDelete(task.id)}>Удалить</button></div></article>;
}
