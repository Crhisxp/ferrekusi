import pg from 'pg';

const { Pool } = pg;

// pool utiliza las variables de entorno inyectadas de forma segura (RNT-01)
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined
});
