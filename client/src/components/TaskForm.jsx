import {useEffect,useState} from 'react';
const empty={title:'',project:'Учебный проект',status:'Нужно сделать',priority:'Средний',dueDate:''};
export default function TaskForm({task,onSave,onCancel}) {
 const [form,setForm]=useState(empty);
 useEffect(()=>setForm(task?{...empty,...task}:empty),[task]);
 const change=e=>setForm({...form,[e.target.name]:e.target.value});
 const submit=e=>{e.preventDefault();onSave(form)};
 return <div className="modal"><form className="taskForm" onSubmit={submit}>
  <h2>{task?'Изменить задачу':'Новая задача'}</h2>
  <label>Название<input name="title" value={form.title} onChange={change} required/></label>
  <label>Проект<input name="project" value={form.project} onChange={change}/></label>
  <label>Срок<input name="dueDate" value={form.dueDate} onChange={change}/></label>
  <label>Статус<select name="status" value={form.status} onChange={change}><option>Нужно сделать</option><option>В работе</option><option>Готово</option></select></label>
  <label>Приоритет<select name="priority" value={form.priority} onChange={change}><option>Низкий</option><option>Средний</option><option>Высокий</option></select></label>
  <div className="actions"><button className="primaryButton">Сохранить</button><button type="button" onClick={onCancel}>Отмена</button></div>
 </form></div>;
}
