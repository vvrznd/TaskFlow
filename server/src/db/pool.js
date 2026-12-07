import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;
pg.types.setTypeParser(1082, (value) => value);

function createPoolConfig() {
  // DATABASE_URL поддерживается для совместимости с ранее созданным локальным .env.
  if (process.env.DATABASE_URL) {
    const connectionUrl = new URL(process.env.DATABASE_URL);
    if (process.env.NODE_ENV === 'test' && process.env.DB_NAME) {
      connectionUrl.pathname = `/${process.env.DB_NAME}`;
    }
    return { connectionString: connectionUrl.toString() };
  }

  return {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.NODE_ENV === 'test'
      ? (process.env.DB_NAME || 'taskflow_test')
      : (process.env.DB_NAME || 'taskflow'),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
  };
}

export const pool = new Pool(createPoolConfig());
