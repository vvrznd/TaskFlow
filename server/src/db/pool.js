import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;
pg.types.setTypeParser(1082, (value) => value);

const connectionUrl = new URL(process.env.DATABASE_URL);
if (process.env.NODE_ENV === 'test' && process.env.DB_NAME) {
  connectionUrl.pathname = `/${process.env.DB_NAME}`;
}

export const pool = new Pool({ connectionString: connectionUrl.toString() });
