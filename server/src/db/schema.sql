CREATE TABLE IF NOT EXISTS tasks (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 title VARCHAR(180) NOT NULL,
 description TEXT NOT NULL DEFAULT '',
 project VARCHAR(100) NOT NULL DEFAULT 'Личное',
 status VARCHAR(30) NOT NULL DEFAULT 'Нужно сделать'
  CHECK (status IN ('Нужно сделать','В работе','Готово')),
 priority VARCHAR(20) NOT NULL DEFAULT 'Средний'
  CHECK (priority IN ('Низкий','Средний','Высокий')),
 due_date DATE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
