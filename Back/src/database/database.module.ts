import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DATABASE_PORT } from './database.port';
import { validateEnvironment } from './environment.validation';
import { PostgresDatabase } from './postgres.database';

@Module({
  providers: [
    {
      provide: DATABASE_PORT,
      inject: [ConfigService],
      useFactory: (config: ConfigService): PostgresDatabase => {
        const environment = validateEnvironment({
          DATABASE_URL: config.get('DATABASE_URL'),
        });
        return new PostgresDatabase(environment.DATABASE_URL);
      },
    },
  ],
  exports: [DATABASE_PORT],
})
export class DatabaseModule {}
