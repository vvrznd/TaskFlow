import {useEffect,useState} from 'react';
const empty={title:'',description:'',project:'Учёба',status:'Нужно сделать',priority:'Средний',dueDate:''};
export default function TaskForm({task,onSave,onCancel}) {
 const [form,setForm]=useState(empty);
 useEffect(()=>setForm(task?{...empty,...task,dueDate:task.dueDate?.slice(0,10)||''}:empty),[task]);
 const change=e=>setForm({...form,[e.target.name]:e.target.value});
 const submit=e=>{e.preventDefault();onSave(form)};
 return <form className="task-form" onSubmit={submit}><h2>{task?'Изменить задачу':'Новая задача'}</h2>
 <label>Название<input name="title" value={form.title} onChange={change} required maxLength="180"/></label>
 <label>Описание<textarea name="description" value={form.description} onChange={change}/></label>
 <div className="form-grid"><label>Проект<input name="project" value={form.project} onChange={change}/></label><label>Срок<input type="date" name="dueDate" value={form.dueDate} onChange={change}/></label>
 <label>Статус<select name="status" value={form.status} onChange={change}><option>Нужно сделать</option><option>В работе</option><option>Готово</option></select></label>
 <label>Приоритет<select name="priority" value={form.priority} onChange={change}><option>Низкий</option><option>Средний</option><option>Высокий</option></select></label></div>
 <div className="actions"><button className="primary">Сохранить</button><button type="button" className="secondary" onClick={onCancel}>Отмена</button></div></form>
}
