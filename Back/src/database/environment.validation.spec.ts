import { validateEnvironment } from './environment.validation';

describe('validateEnvironment', () => {
  it('requires a database URL', () => {
    expect(() => validateEnvironment({})).toThrow('DATABASE_URL is required');
  });

  it('accepts a PostgreSQL connection URL', () => {
    const environment = {
      DATABASE_URL: 'postgresql://user:password@localhost:5432/id_card',
      PORT: '3000',
    };

    expect(validateEnvironment(environment)).toEqual(environment);
  });

  it('rejects non-PostgreSQL URLs', () => {
    expect(() =>
      validateEnvironment({ DATABASE_URL: 'mysql://localhost/id_card' }),
    ).toThrow('must use the postgres or postgresql scheme');
  });
});
