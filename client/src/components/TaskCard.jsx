export default function TaskCard({task}) {
  return <article className="taskCard"><div className="taskTop"><span className={'priority '+task.priority.toLowerCase()}>{task.priority}</span><span>{task.project}</span></div><h3>{task.title}</h3><div className="taskMeta"><span>{task.dueDate}</span><span>{task.status}</span></div></article>;
}
