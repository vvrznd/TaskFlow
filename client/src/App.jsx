import {useEffect,useMemo,useState} from 'react';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import StatCard from './components/StatCard.jsx';
import TaskCard from './components/TaskCard.jsx';
import TaskForm from './components/TaskForm.jsx';
import TaskToolbar from './components/TaskToolbar.jsx';
import {initialTasks} from './data/tasks.js';

function loadTasks() {
 try { const saved=localStorage.getItem('taskflow-tasks'); return saved?JSON.parse(saved):initialTasks; }
 catch { return initialTasks; }
}
export default function App() {
 const [tasks,setTasks]=useState(loadTasks);
 const [search,setSearch]=useState('');
 const [statusFilter,setStatusFilter]=useState('Все');
 const [editingTask,setEditingTask]=useState(null);
 const [formOpen,setFormOpen]=useState(false);
 useEffect(()=>localStorage.setItem('taskflow-tasks',JSON.stringify(tasks)),[tasks]);
 const filteredTasks=useMemo(()=>tasks.filter(task=>
  (task.title+' '+task.project).toLowerCase().includes(search.trim().toLowerCase()) &&
  (statusFilter==='Все'||task.status===statusFilter)),[tasks,search,statusFilter]);
 const openCreate=()=>{setEditingTask(null);setFormOpen(true)};
 const openEdit=task=>{setEditingTask(task);setFormOpen(true)};
 const saveTask=data=>{
  if(editingTask)setTasks(current=>current.map(t=>t.id===editingTask.id?{...t,...data}:t));
  else setTasks(current=>[{id:crypto.randomUUID(),...data},...current]);
  setFormOpen(false);setEditingTask(null);
 };
 const deleteTask=id=>{if(confirm('Удалить задачу?'))setTasks(current=>current.filter(t=>t.id!==id))};
 const changeStatus=(id,status)=>setTasks(current=>current.map(t=>t.id===id?{...t,status}:t));
 const resetTasks=()=>setTasks(initialTasks);
 const done=tasks.filter(t=>t.status==='Готово').length;
 const progress=tasks.filter(t=>t.status==='В работе').length;
 const projects=new Set(tasks.map(t=>t.project)).size;
 return <div className="appShell"><Sidebar/><main className="content"><Header onCreateTask={openCreate}/>
  <section className="statsGrid"><StatCard label="Всего задач" value={tasks.length} note="Все записи"/><StatCard label="В работе" value={progress} note="Активные задачи"/><StatCard label="Готово" value={done} note="Завершенные"/><StatCard label="Проектов" value={projects} note="Уникальные проекты"/></section>
  <section className="panel"><div className="sectionHeading"><h2>Мои задачи</h2><button onClick={resetTasks}>Исходные задачи</button></div>
   <TaskToolbar search={search} statusFilter={statusFilter} onSearchChange={setSearch} onStatusFilterChange={setStatusFilter}/>
   <p>Найдено задач: {filteredTasks.length}</p><div className="taskList">{filteredTasks.map(task=><TaskCard key={task.id} task={task} onEdit={openEdit} onDelete={deleteTask} onStatusChange={changeStatus}/>)}</div>
  </section></main>{formOpen&&<TaskForm task={editingTask} onSave={saveTask} onCancel={()=>setFormOpen(false)}/>}</div>;
}
