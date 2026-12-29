export const DATABASE_PORT = Symbol('DATABASE_PORT');

export interface DatabaseRow {
  [column: string]: unknown;
}

export interface SqlExecutor {
  query<Row extends DatabaseRow = DatabaseRow>(
    sql: string,
    values?: readonly unknown[],
  ): Promise<Row[]>;
}

export interface DatabasePort extends SqlExecutor {
  ping(): Promise<void>;
  transaction<Result>(
    operation: (transaction: SqlExecutor) => Promise<Result>,
  ): Promise<Result>;
}
