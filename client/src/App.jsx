import {useEffect,useMemo,useState} from 'react';
import {Routes,Route,Link} from 'react-router-dom';
import Sidebar from './components/Sidebar.jsx';
import TaskCard from './components/TaskCard.jsx';
import TaskForm from './components/TaskForm.jsx';
import TaskToolbar from './components/TaskToolbar.jsx';
import TaskDetailPage from './pages/TaskDetailPage.jsx';
import {getTasks,createTask,updateTask,deleteTask} from './api/tasksApi.js';

function TasksPage({tasks,onCreate,onEdit,onDelete,onStatus,onRefresh}) {
 const [search,setSearch]=useState(''),[status,setStatus]=useState('Все');
 const filtered=useMemo(()=>tasks.filter(t=>(t.title+' '+t.project).toLowerCase().includes(search.toLowerCase())&&(status==='Все'||t.status===status)),[tasks,search,status]);
 return <section className="panel"><div className="sectionHeading"><h1>Мои задачи</h1><button className="primaryButton" onClick={onCreate}>+ Новая задача</button></div>
  <TaskToolbar search={search} statusFilter={status} onSearchChange={setSearch} onStatusFilterChange={setStatus}/><button onClick={onRefresh}>Обновить</button>
  <div className="taskList">{filtered.map(t=><TaskCard key={t.id} task={t} onEdit={onEdit} onDelete={onDelete} onStatusChange={onStatus}/>)}</div>
  {!filtered.length&&<p>Задачи не найдены.</p>}</section>;
}
export default function App(){
 const [tasks,setTasks]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[form,setForm]=useState(null);
 async function refresh(){setError('');try{setTasks(await getTasks());}catch(e){setError(e.message);}finally{setLoading(false);}}
 useEffect(()=>{refresh();},[]);
 async function save(data){try{if(form?.id)await updateTask(form.id,data);else await createTask(data);setForm(null);await refresh();}catch(e){setError(e.message);}}
 async function remove(id){if(confirm('Удалить задачу?')){try{await deleteTask(id);await refresh();}catch(e){setError(e.message);}}}
 async function changeStatus(id,status){try{await updateTask(id,{status});await refresh();}catch(e){setError(e.message);}}
 if(loading)return <p className="loading">Загрузка задач...</p>;
 return <div className="appShell"><Sidebar/><main className="content"><header className="topbar"><div><p className="eyebrow">TaskFlow</p><h1>Планирование задач</h1><p>Данные загружаются через REST API.</p></div><Link to="/tasks">Все задачи</Link></header>
 {error&&<p className="error">{error}</p>}
 <Routes><Route path="/" element={<section className="panel"><h2>Всего задач: {tasks.length}</h2><TasksPage tasks={tasks.slice(0,3)} onCreate={()=>setForm({})} onEdit={setForm} onDelete={remove} onStatus={changeStatus} onRefresh={refresh}/></section>}/>
 <Route path="/tasks" element={<TasksPage tasks={tasks} onCreate={()=>setForm({})} onEdit={setForm} onDelete={remove} onStatus={changeStatus} onRefresh={refresh}/>}/>
 <Route path="/tasks/:id" element={<TaskDetailPage/>}/></Routes></main>
 {form&&<div className="modal"><TaskForm task={form.id?form:null} onSave={save} onCancel={()=>setForm(null)}/></div>}</div>;
}
