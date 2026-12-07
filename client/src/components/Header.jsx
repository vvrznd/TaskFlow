export default function Header({onCreateTask}) {
 return <header className="topbar"><div><p className="eyebrow">TaskFlow</p><h1>Мои задачи</h1><p className="subtitle">Создавайте и отслеживайте свои задачи.</p></div><button className="primaryButton" onClick={onCreateTask}>+ Новая задача</button></header>;
}
