import { INestApplication, ValidationPipe } from '@nestjs/common';
import { TestingModule, Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import request from 'supertest';
import { Connection } from 'typeorm';
import { User } from '../src/auth/user.entity';
import { loadFixturesBase, tokenForUserBase } from './utils';

let app: INestApplication;
let mod: TestingModule;
let connection: Connection;

const loadFixtures = async (sqlFileName: string) =>
  loadFixturesBase(connection, sqlFileName);

const tokenForUser = (
  user: Partial<User> = {
    id: 1,
    username: 'e2e-test',
  },
): string => tokenForUserBase(app, user);

describe('Events (e2e)', () => {
  beforeEach(async () => {
    mod = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = mod.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();

    connection = app.get(Connection);
  });

  afterEach(async () => {
    await app.close();
  });

  it('should return an empty list of events', async () => {
    return request(app.getHttpServer())
      .get('/events')
      .expect(200)
      .then((response) => {
        expect(response.body.data.length).toBe(0);
      });
  });

  it('should return a single event', async () => {
    await loadFixtures('1-event-1-user.sql');

    return request(app.getHttpServer())
      .get('/events/1')
      .expect(200)
      .then((res) => {
        expect(res.body.id).toBe(1);
        expect(res.body.name).toBe('Interesting Party');
      });
  });

  it('should return a list of (2) events', async () => {
    await loadFixtures('2-events-1-user.sql');

    return request(app.getHttpServer())
      .get('/events')
      .expect(200)
      .then((response) => {
        expect(response.body.first).toBe(1);
        expect(response.body.last).toBe(2);

        expect(response.body.limit).toBe(10);
        expect(response.body.total).toBe(2);
      });
  });

  it('should throw an error when creating event being unauthenticated', async () => {
    return request(app.getHttpServer()).post('/events').send({}).expect(401);
  });

  it('should throw an error when creating event with wrong input', async () => {
    await loadFixtures('1-user.sql');

    return request(app.getHttpServer())
      .post('/events')
      .set('Authorization', `Bearer ${tokenForUser()}`)
      .send({ name: 'kir' })
      .expect(400)
      .then((response) => {
        expect(response.body).toMatchObject({
          statusCode: 400,
          error: 'Bad Request',
        });
      });
  });

  it('should create an event', async () => {
    await loadFixtures('1-user.sql');
    const when = new Date().toISOString();

    return request(app.getHttpServer())
      .post('/events')
      .set('Authorization', `Bearer ${tokenForUser()}`)
      .send({
        name: 'E2e Event',
        description: 'A fake event from e2e tests',
        when,
        address: 'Street 123',
      })
      .expect(201)
      .then((_) => {
        return request(app.getHttpServer())
          .get('/events/1')
          .expect(200)
          .then((response) => {
            expect(response.body).toMatchObject({
              id: 1,
              name: 'E2e Event',
              description: 'A fake event from e2e tests',
              address: 'Street 123',
            });
          });
      });
  });

  it('should throw an error when changing non existing event', () => {
    return request(app.getHttpServer())
      .put('/events/100')
      .set('Authorization', `Bearer ${tokenForUser()}`)
      .send({})
      .expect(404);
  });

  it('should throw an error when changing an event of other user', async () => {
    await loadFixtures('1-event-2-users.sql');

    return request(app.getHttpServer())
      .patch('/events/1')
      .set(
        'Authorization',
        `Bearer ${tokenForUser({ id: 2, username: 'nasty' })}`,
      )
      .send({ name: 'Update event name' })
      .expect(403);
  });

  it('should update an event name', async () => {
    await loadFixtures('1-event-1-user.sql');

    return request(app.getHttpServer())
      .patch('/events/1')
      .set('Authorization', `Bearer ${tokenForUser()}`)
      .send({ name: 'Update event name' })
      .expect(200)
      .then((response) => {
        expect(response.body.name).toBe('Update event name');
      });
  });

  it('should remove an event', async () => {
    await loadFixtures('1-event-1-user.sql');

    return request(app.getHttpServer())
      .delete('/events/1')
      .set('Authorization', `Bearer ${tokenForUser()}`)
      .expect(204)
      .then((response) => {
        return request(app.getHttpServer()).get('/events/1').expect(404);
      });
  });

  it('should throw an error when removing an event of other user', async () => {
    await loadFixtures('1-event-2-users.sql');

    return request(app.getHttpServer())
      .delete('/events/1')
      .set(
        'Authorization',
        `Bearer ${tokenForUser({ id: 2, username: 'nasty' })}`,
      )
      .expect(403);
  });

  it('should throw an error when removing non existing event', async () => {
    await loadFixtures('1-user.sql');

    return request(app.getHttpServer())
      .delete('/events/100')
      .set('Authorization', `Bearer ${tokenForUser()}`)
      .expect(404);
  });
});
