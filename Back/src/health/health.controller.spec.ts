import { ServiceUnavailableException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DATABASE_PORT, DatabasePort } from '../database/database.port';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  let controller: HealthController;
  let database: Pick<DatabasePort, 'ping'>;

  beforeEach(async () => {
    database = { ping: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [{ provide: DATABASE_PORT, useValue: database }],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('reports the database as connected after a successful ping', async () => {
    await expect(controller.check()).resolves.toEqual({
      status: 'ok',
      database: 'connected',
    });
    expect(database.ping).toHaveBeenCalledTimes(1);
  });

  it('reports an unavailable database as service unavailable', async () => {
    jest.spyOn(database, 'ping').mockRejectedValue(new Error('connection refused'));

    await expect(controller.check()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });
});
