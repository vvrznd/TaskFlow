import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();
const {Pool}=pg;
pg.types.setTypeParser(1082,value=>value);
export const pool=new Pool({connectionString:process.env.DATABASE_URL});
