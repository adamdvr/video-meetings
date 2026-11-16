import { randomUUID } from 'node:crypto';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

const PASSWORD = 'correct-horse-battery';

const uniqueEmail = () => `user-${randomUUID()}@example.com`;

describe('Profile (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  async function registerUser(email = uniqueEmail()): Promise<string> {
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, password: PASSWORD })
      .expect(201);
    return (res.body as { accessToken: string }).accessToken;
  }

  describe('GET /users/me', () => {
    it('возвращает профиль нового пользователя', async () => {
      const email = uniqueEmail();
      const token = await registerUser(email);

      const res = await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      const body = res.body as Record<string, unknown>;
      expect(typeof body.id).toBe('string');
      expect(body.email).toBe(email);
      expect(body.name).toBeNull();
      expect(body.avatarUpdatedAt).toBeNull();
      expect(Number.isNaN(Date.parse(body.createdAt as string))).toBe(false);
    });

    it('отдаёт только поля профиля и не отдаёт хеш пароля', async () => {
      const token = await registerUser();

      const res = await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(Object.keys(res.body as object).sort()).toEqual([
        'avatarUpdatedAt',
        'createdAt',
        'email',
        'id',
        'name',
      ]);
      expect(JSON.stringify(res.body)).not.toContain('passwordHash');
    });

    it('без токена отвечает 401', async () => {
      await request(app.getHttpServer()).get('/users/me').expect(401);
    });

    it('с неверным токеном отвечает 401', async () => {
      await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', 'Bearer not-a-token')
        .expect(401);
    });
  });
});
