import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser, registerUser } from '../api/authApi.js';

export function LoginPage({ onAuthenticated }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      const user = await loginUser({ email, password });
      onAuthenticated(user);
      navigate('/');
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={submit}>
        <h1>Вход в TaskFlow</h1>
        <label>
          Email
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </label>
        <label>
          Пароль
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        <label className="check">
          <input type="checkbox" checked={showPassword} onChange={(event) => setShowPassword(event.target.checked)} />
          Показать пароль
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary">Войти</button>
        <p>Нет аккаунта? <Link to="/register">Регистрация</Link></p>
      </form>
    </div>
  );
}

export function RegisterPage({ onAuthenticated }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  function change(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      const user = await registerUser(form);
      onAuthenticated(user);
      navigate('/');
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={submit}>
        <h1>Создать аккаунт</h1>
        <label>
          Имя
          <input name="name" value={form.name} onChange={change} minLength="2" required />
        </label>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={change} required />
        </label>
        <label>
          Пароль
          <input name="password" type="password" minLength="8" value={form.password} onChange={change} required />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary">Зарегистрироваться</button>
        <p>Уже зарегистрированы? <Link to="/login">Войти</Link></p>
      </form>
    </div>
  );
}
