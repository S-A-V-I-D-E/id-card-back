import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './database/database.module';
import { HealthController } from './health/health.controller';
import { PersonModule } from './modules/person/person.module';
import { CardModule } from './modules/card/card.module';
import { TemplateModule } from './modules/template/template.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', 'backend.env'],
    }),
    DatabaseModule,
    PersonModule,
    CardModule,
    TemplateModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
