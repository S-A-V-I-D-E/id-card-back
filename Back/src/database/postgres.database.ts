import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Pool, PoolClient } from 'pg';
import { DatabasePort, DatabaseRow, SqlExecutor } from './database.port';

@Injectable()
export class PostgresDatabase implements DatabasePort, OnModuleDestroy {
  private readonly logger = new Logger(PostgresDatabase.name);
  private readonly pool: Pool;

  constructor(connectionString: string) {
    this.pool = new Pool({ connectionString });
    this.pool.on('error', (error: Error) => {
      this.logger.error('Unexpected PostgreSQL pool error.', error.stack);
    });
  }

  async query<Row extends DatabaseRow = DatabaseRow>(
    sql: string,
    values: readonly unknown[] = [],
  ): Promise<Row[]> {
    const result = await this.pool.query<Row>(sql, [...values]);
    return result.rows;
  }

  async ping(): Promise<void> {
    await this.query('SELECT 1');
  }

  async transaction<Result>(
    operation: (transaction: SqlExecutor) => Promise<Result>,
  ): Promise<Result> {
    const client = await this.pool.connect();

    try {
      await client.query('BEGIN');
      const result = await operation(this.createExecutor(client));
      await client.query('COMMIT');
      return result;
    } catch (error) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
        this.logger.error(
          'PostgreSQL transaction rollback failed.',
          rollbackError instanceof Error ? rollbackError.stack : undefined,
        );
      }

      throw error;
    } finally {
      client.release();
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }

  private createExecutor(client: PoolClient): SqlExecutor {
    return {
      query: async <Row extends DatabaseRow = DatabaseRow>(
        sql: string,
        values: readonly unknown[] = [],
      ): Promise<Row[]> => {
        const result = await client.query<Row>(sql, [...values]);
        return result.rows;
      },
    };
  }
}
