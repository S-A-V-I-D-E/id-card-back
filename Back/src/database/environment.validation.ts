function requireDatabaseUrl(value: unknown): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error('DATABASE_URL is required to start the backend.');
  }

  let parsedDatabaseUrl: URL;
  try {
    parsedDatabaseUrl = new URL(value);
  } catch {
    throw new Error('DATABASE_URL must be a valid PostgreSQL connection URL.');
  }

  if (
    parsedDatabaseUrl.protocol !== 'postgres:' &&
    parsedDatabaseUrl.protocol !== 'postgresql:'
  ) {
    throw new Error('DATABASE_URL must use the postgres or postgresql scheme.');
  }

  return value.trim();
}

export function validateEnvironment(
  environment: Record<string, unknown>,
): Record<string, unknown> & { DATABASE_URL: string } {
  return {
    ...environment,
    DATABASE_URL: requireDatabaseUrl(environment.DATABASE_URL),
  };
}
