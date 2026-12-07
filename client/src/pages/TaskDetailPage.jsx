import {useEffect,useState} from 'react';
import {Link,useParams} from 'react-router-dom';
import {getTask} from '../api/tasksApi.js';
export default function TaskDetailPage(){
 const {id}=useParams();const [task,setTask]=useState(null);const [error,setError]=useState('');
 useEffect(()=>{getTask(id).then(setTask).catch(e=>setError(e.message));},[id]);
 if(error)return <section className="panel"><p className="error">{error}</p><Link to="/tasks">К списку задач</Link></section>;
 if(!task)return <p>Загрузка...</p>;
 return <section className="panel"><Link to="/tasks">← К списку задач</Link><h1>{task.title}</h1><p>{task.description}</p><p>Проект: {task.project}</p><p>Статус: {task.status}</p><p>Приоритет: {task.priority}</p><p>Срок: {task.dueDate||'Не указан'}</p></section>;
}
