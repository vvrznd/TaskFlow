import { NavLink } from 'react-router-dom';

export default function Sidebar({ user, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">T</div>
        <div>
          <b>TaskFlow</b>
          <small>student edition</small>
        </div>
      </div>

      <nav aria-label="Основная навигация">
        <NavLink to="/" end>Обзор</NavLink>
        <NavLink to="/tasks">Мои задачи</NavLink>
        <NavLink to="/profile">Профиль</NavLink>
      </nav>

      <div className="sidebar-user">
        <b>{user.name}</b>
        <small>{user.email}</small>
        <button className="secondary" type="button" onClick={onLogout}>
          Выйти
        </button>
      </div>

      <div className="sidebar-note">
        Практические работы<br />
        ИКБО-20-25
      </div>
    </aside>
  );
}
