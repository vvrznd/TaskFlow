export default function Sidebar() {
  return <aside className="sidebar">
    <div className="brand"><div className="brandMark">T</div><div><strong>TaskFlow</strong><small>student edition</small></div></div>
    <nav><a className="active">Обзор</a><a>Мои задачи</a><a>Проекты</a></nav>
    <div className="sidebarNote"><strong>Практика 1</strong><span>Статический интерфейс на React</span></div>
  </aside>;
}
