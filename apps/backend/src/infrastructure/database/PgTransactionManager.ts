import { ITransactionManager } from '../../application/ports/Repositories.js';
import { pool } from './DbConnection.js';
import { AsyncLocalStorage } from 'async_hooks';
import pg from 'pg';

export const transactionStorage = new AsyncLocalStorage<pg.PoolClient>();

export class PgTransactionManager implements ITransactionManager {
  public async runInTransaction<T>(work: () => Promise<T>): Promise<T> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await transactionStorage.run(client, async () => {
        return await work();
      });
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

export function getDbClient(): pg.Pool | pg.PoolClient {
  return transactionStorage.getStore() || pool;
}
