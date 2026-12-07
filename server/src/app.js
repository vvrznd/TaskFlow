import express from 'express';
import cors from 'cors';
import session from 'express-session';
import pgSession from 'connect-pg-simple';
import bcrypt from 'bcrypt';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './db/pool.js';
import { requireAuth } from './middleware/requireAuth.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import { validateTask } from './validation/validators.js';

const app = express();
const PgStore = pgSession(session);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDist = path.resolve(__dirname, '../../client/dist');

if (process.env.NODE_ENV !== 'production') {
  app.use(cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  }));
}

app.use(express.json());
app.use(session({
  store: new PgStore({ pool, tableName: 'user_sessions', createTableIfMissing: false }),
  secret: process.env.SESSION_SECRET || 'development-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    // COOKIE_SECURE=false допустим для локального HTTP; на HTTPS-сервере задайте true.
    secure: process.env.COOKIE_SECURE === 'true',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
}));

async function getUserProfile(userId) {
  const result = await pool.query(
    `SELECT
       u.id,
       u.name,
       u.email,
       u.created_at AS "createdAt",
       COUNT(t.id)::int AS "taskCount"
     FROM users u
     LEFT JOIN tasks t ON t.user_id = u.id
     WHERE u.id = $1
     GROUP BY u.id`,
    [userId],
  );
  return result.rows[0] || null;
}

app.get('/api/health', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    next(error);
  }
});

app.post('/api/auth/register', async (req, res, next) => {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!name || name.length < 2) {
      return res.status(400).json({ message: 'Имя должно содержать минимум 2 символа' });
    }
    if (!email || !email.includes('@')) {
      return res.status(400).json({ message: 'Укажите корректный email' });
    }
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ message: 'Пароль должен содержать минимум 8 символов' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      'INSERT INTO users(name, email, password_hash) VALUES($1, $2, $3) RETURNING id',
      [name, email, passwordHash],
    );

    req.session.userId = result.rows[0].id;
    const user = await getUserProfile(req.session.userId);
    res.status(201).json(user);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ message: 'Пользователь с таким email уже существует' });
    }
    next(error);
  }
});

app.post('/api/auth/login', async (req, res, next) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;
    if (!email || typeof password !== 'string') {
      return res.status(400).json({ message: 'Укажите email и пароль' });
    }

    const result = await pool.query(
      'SELECT id, password_hash FROM users WHERE email = $1',
      [email],
    );
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: 'Неверный email или пароль' });
    }

    req.session.userId = user.id;
    res.json(await getUserProfile(user.id));
  } catch (error) {
    next(error);
  }
});

app.post('/api/auth/logout', (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie('connect.sid');
    res.status(204).end();
  });
});

app.get('/api/auth/me', requireAuth, async (req, res, next) => {
  try {
    const user = await getUserProfile(req.session.userId);
    if (!user) return res.status(401).json({ message: 'Сессия пользователя недействительна' });
    res.json(user);
  } catch (error) {
    next(error);
  }
});

app.get('/api/tasks', requireAuth, async (req, res, next) => {
  try {
    const values = [req.session.userId];
    let sql = `SELECT id, title, description, project, status, priority,
                      due_date AS "dueDate", created_at AS "createdAt", updated_at AS "updatedAt"
               FROM tasks WHERE user_id = $1`;

    for (const [key, column] of [['status', 'status'], ['priority', 'priority'], ['project', 'project']]) {
      if (req.query[key]) {
        values.push(req.query[key]);
        sql += ` AND ${column} = $${values.length}`;
      }
    }

    sql += ' ORDER BY created_at DESC';
    const result = await pool.query(sql, values);
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

app.get('/api/tasks/:id', requireAuth, async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, title, description, project, status, priority,
              due_date AS "dueDate", created_at AS "createdAt", updated_at AS "updatedAt"
       FROM tasks WHERE id = $1 AND user_id = $2`,
      [req.params.id, req.session.userId],
    );
    if (!result.rowCount) return res.status(404).json({ message: 'Задача не найдена' });
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

app.post('/api/tasks', requireAuth, async (req, res, next) => {
  try {
    const errors = validateTask(req.body);
    if (errors.length) return res.status(400).json({ message: errors.join('. ') });

    const {
      title,
      description = '',
      project = 'Личное',
      status = 'Нужно сделать',
      priority = 'Средний',
      dueDate = null,
    } = req.body;

    const result = await pool.query(
      `INSERT INTO tasks(user_id, title, description, project, status, priority, due_date)
       VALUES($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, title, description, project, status, priority,
                 due_date AS "dueDate", created_at AS "createdAt", updated_at AS "updatedAt"`,
      [req.session.userId, title.trim(), description, project, status, priority, dueDate || null],
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

app.patch('/api/tasks/:id', requireAuth, async (req, res, next) => {
  try {
    const errors = validateTask(req.body, true);
    if (errors.length) return res.status(400).json({ message: errors.join('. ') });

    const current = await pool.query(
      `SELECT id, title, description, project, status, priority,
              due_date AS "dueDate", created_at AS "createdAt", updated_at AS "updatedAt"
       FROM tasks WHERE id = $1 AND user_id = $2`,
      [req.params.id, req.session.userId],
    );
    if (!current.rowCount) return res.status(404).json({ message: 'Задача не найдена' });

    const task = { ...current.rows[0], ...req.body };
    const result = await pool.query(
      `UPDATE tasks
       SET title = $1, description = $2, project = $3, status = $4,
           priority = $5, due_date = $6, updated_at = NOW()
       WHERE id = $7 AND user_id = $8
       RETURNING id, title, description, project, status, priority,
                 due_date AS "dueDate", created_at AS "createdAt", updated_at AS "updatedAt"`,
      [
        task.title.trim(),
        task.description,
        task.project,
        task.status,
        task.priority,
        task.dueDate || null,
        req.params.id,
        req.session.userId,
      ],
    );
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/tasks/:id', requireAuth, async (req, res, next) => {
  try {
    const result = await pool.query(
      'DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.session.userId],
    );
    if (!result.rowCount) return res.status(404).json({ message: 'Задача не найдена' });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.get('/api/stats', requireAuth, async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT COUNT(*)::int AS total,
              COUNT(*) FILTER (WHERE status = 'В работе')::int AS "inProgress",
              COUNT(*) FILTER (WHERE status = 'Готово')::int AS done
       FROM tasks WHERE user_id = $1`,
      [req.session.userId],
    );
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(clientDist));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use(notFound);
app.use(errorHandler);

export default app;
