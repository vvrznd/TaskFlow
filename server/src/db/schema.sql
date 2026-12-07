CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(180) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  project VARCHAR(100) NOT NULL DEFAULT 'Личное',
  status VARCHAR(30) NOT NULL DEFAULT 'Нужно сделать' CHECK (status IN ('Нужно сделать','В работе','Готово')),
  priority VARCHAR(20) NOT NULL DEFAULT 'Средний' CHECK (priority IN ('Низкий','Средний','Высокий')),
  due_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);

-- PostgreSQL session storage (connect-pg-simple)
CREATE TABLE IF NOT EXISTS user_sessions (
  sid VARCHAR NOT NULL,
  sess JSON NOT NULL,
  expire TIMESTAMP(6) NOT NULL
);
DO $$
DECLARE
  existing_primary_key TEXT;
BEGIN
  SELECT pg_get_constraintdef(oid)
  INTO existing_primary_key
  FROM pg_constraint
  WHERE conrelid = 'public.user_sessions'::regclass
    AND contype = 'p';

  IF existing_primary_key IS NULL THEN
    ALTER TABLE public.user_sessions
      ADD CONSTRAINT user_sessions_pkey PRIMARY KEY (sid);
  ELSIF existing_primary_key <> 'PRIMARY KEY (sid)' THEN
    RAISE EXCEPTION 'Unexpected primary key on user_sessions: %', existing_primary_key;
  END IF;
END $$;
CREATE INDEX IF NOT EXISTS idx_user_sessions_expire ON user_sessions(expire);
