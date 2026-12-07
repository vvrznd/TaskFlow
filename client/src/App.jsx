import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import StatCard from './components/StatCard.jsx';
import TaskCard from './components/TaskCard.jsx';
import {tasks} from './data/tasks.js';

export default function App() {
  const done=tasks.filter(task=>task.status==='Готово').length;
  const progress=tasks.filter(task=>task.status==='В работе').length;
  const projects=new Set(tasks.map(task=>task.project)).size;
  return <div className="appShell"><Sidebar/><main className="content"><Header/><section className="statsGrid">
    <StatCard label="Всего задач" value={tasks.length} note="Все записи"/>
    <StatCard label="В работе" value={progress} note="Активные задачи"/>
    <StatCard label="Готово" value={done} note="Завершенные"/>
    <StatCard label="Проектов" value={projects} note="Уникальные проекты"/>
  </section><section className="panel"><h2>Мои задачи</h2><div className="taskList">{tasks.map(task=><TaskCard key={task.id} task={task}/>)}</div></section></main></div>;
}
