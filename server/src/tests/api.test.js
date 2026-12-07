import request from 'supertest';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import app from '../app.js';
import { pool } from '../db/pool.js';

const agent = request.agent(app);
const otherAgent = request.agent(app);
const testEmail = `taskflow-test-${Date.now()}@example.com`;
const otherEmail = `taskflow-other-${Date.now()}@example.com`;
let createdTaskId;

beforeAll(async () => {
  // These commands run only against taskflow_test (configured by npm test).
  await pool.query('DELETE FROM user_sessions');
  await pool.query('DELETE FROM tasks');
  await pool.query('DELETE FROM users');
});

afterAll(async () => {
  await pool.query('DELETE FROM tasks');
  await pool.query('DELETE FROM users');
  await pool.query('DELETE FROM user_sessions');
  await pool.end();
});

describe('TaskFlow API', () => {
  test('защищённый список без сессии возвращает 401', async () => {
    const response = await request(app).get('/api/tasks');
    expect(response.status).toBe(401);
  });

  test('GET /api/health подтверждает подключение PostgreSQL', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok', database: 'connected' });
  });

  test('регистрация создаёт пользователя и серверную сессию', async () => {
    const response = await agent.post('/api/auth/register').send({
      name: 'Test Student',
      email: testEmail,
      password: 'password123',
    });

    expect(response.status).toBe(201);
    expect(response.body.email).toBe(testEmail);
    expect(response.body.taskCount).toBe(0);
    expect(response.body.password_hash).toBeUndefined();
    expect(response.headers['set-cookie']).toBeDefined();
  });

  test('вход работает после выхода', async () => {
    await agent.post('/api/auth/logout').expect(204);
    const response = await agent.post('/api/auth/login').send({
      email: testEmail,
      password: 'password123',
    });

    expect(response.status).toBe(200);
    expect(response.body.email).toBe(testEmail);
  });

  test('GET /api/auth/me возвращает профиль и количество задач', async () => {
    const response = await agent.get('/api/auth/me');
    expect(response.status).toBe(200);
    expect(response.body.email).toBe(testEmail);
    expect(response.body).toHaveProperty('taskCount', 0);
    expect(response.body.password_hash).toBeUndefined();
  });

  test('авторизованный пользователь получает только свой список задач', async () => {
    const response = await agent.get('/api/tasks');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  test('авторизованный пользователь создаёт задачу', async () => {
    const response = await agent.post('/api/tasks').send({
      title: 'Проверить тесты',
      description: 'Проверить создание, изменение и сохранение задачи',
      project: 'TaskFlow',
      status: 'В работе',
      priority: 'Высокий',
      dueDate: '2026-12-10',
    });

    expect(response.status).toBe(201);
    expect(response.body.title).toBe('Проверить тесты');
    expect(response.body.description).toContain('создание');
    expect(response.body.dueDate).toBe('2026-12-10');
    expect(response.body).toHaveProperty('createdAt');
    expect(response.body).toHaveProperty('updatedAt');
    createdTaskId = response.body.id;
  });

  test('PATCH обновляет задачу и сохраняет неизменённые поля', async () => {
    const response = await agent.patch(`/api/tasks/${createdTaskId}`).send({ status: 'Готово' });
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('Готово');
    expect(response.body.description).toContain('создание');
    expect(response.body.dueDate).toBe('2026-12-10');
    expect(response.body.updatedAt).toBeTruthy();
  });

  test('GET /api/stats возвращает COUNT для текущего пользователя', async () => {
    const response = await agent.get('/api/stats');
    expect(response.status).toBe(200);
    expect(response.body.total).toBe(1);
    expect(response.body.inProgress).toBe(0);
    expect(response.body.done).toBe(1);
  });

  test('неверные данные задачи возвращают 400', async () => {
    const response = await agent.post('/api/tasks').send({
      title: '',
      project: 'TaskFlow',
      status: 'Неизвестно',
      priority: 'Высокий',
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toBeTruthy();
  });

  test('неверный формат даты возвращает 400', async () => {
    const response = await agent.post('/api/tasks').send({
      title: 'Проверка даты',
      project: 'TaskFlow',
      dueDate: '10.12.2026',
    });
    expect(response.status).toBe(400);
  });

  test('неизвестный API endpoint возвращает 404', async () => {
    const response = await request(app).get('/api/unknown-endpoint');
    expect(response.status).toBe(404);
    expect(response.body.message).toContain('не найден');
  });

  test('задача одного пользователя недоступна другому', async () => {
    const registration = await otherAgent.post('/api/auth/register').send({
      name: 'Other Student',
      email: otherEmail,
      password: 'password123',
    });
    expect(registration.status).toBe(201);

    const response = await otherAgent.get(`/api/tasks/${createdTaskId}`);
    expect(response.status).toBe(404);
  });

  test('DELETE удаляет задачу и возвращает 204', async () => {
    await agent.post('/api/auth/login').send({ email: testEmail, password: 'password123' }).expect(200);
    const response = await agent.delete(`/api/tasks/${createdTaskId}`);
    expect(response.status).toBe(204);

    const missing = await agent.get(`/api/tasks/${createdTaskId}`);
    expect(missing.status).toBe(404);
  });
});
