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

  describe('PATCH /users/me', () => {
    const patch = (token: string | null, body: object) => {
      const req = request(app.getHttpServer()).patch('/users/me');
      return (token ? req.set('Authorization', `Bearer ${token}`) : req).send(
        body,
      );
    };

    const getName = async (token: string) => {
      const res = await request(app.getHttpServer())
        .get('/users/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
      return (res.body as { name: string | null }).name;
    };

    it('обрезает имя по краям и сохраняет его', async () => {
      const token = await registerUser();

      const res = await patch(token, { name: '  Анна Иванова  ' }).expect(200);

      const body = res.body as Record<string, unknown>;
      expect(body.name).toBe('Анна Иванова');
      expect(JSON.stringify(body)).not.toContain('passwordHash');
      expect(await getName(token)).toBe('Анна Иванова');
    });

    it('принимает имя ровно из 100 символов', async () => {
      const token = await registerUser();
      const name = 'а'.repeat(100);

      const res = await patch(token, { name }).expect(200);

      expect((res.body as { name: string }).name).toBe(name);
    });

    it('null удаляет имя', async () => {
      const token = await registerUser();
      await patch(token, { name: 'Анна' }).expect(200);

      const res = await patch(token, { name: null }).expect(200);

      expect((res.body as { name: null }).name).toBeNull();
      expect(await getName(token)).toBeNull();
    });

    it('строка из пробелов даёт 400 и не меняет имя', async () => {
      const token = await registerUser();
      await patch(token, { name: 'Анна' }).expect(200);

      const res = await patch(token, { name: '   ' }).expect(400);

      expect((res.body as { message: string[] }).message[0]).toMatch(/^name /);
      expect(await getName(token)).toBe('Анна');
    });

    it('имя из 101 символа даёт 400 и не меняет имя', async () => {
      const token = await registerUser();
      await patch(token, { name: 'Анна' }).expect(200);

      const res = await patch(token, { name: 'а'.repeat(101) }).expect(400);

      expect((res.body as { message: string[] }).message[0]).toMatch(/^name /);
      expect(await getName(token)).toBe('Анна');
    });

    it('без токена отвечает 401 и не меняет имя', async () => {
      const token = await registerUser();
      await patch(token, { name: 'Анна' }).expect(200);

      await patch(null, { name: 'Взлом' }).expect(401);

      expect(await getName(token)).toBe('Анна');
    });

    it('каждый пользователь меняет только своё имя', async () => {
      const first = await registerUser();
      const second = await registerUser();

      await patch(first, { name: 'Первый' }).expect(200);
      expect(await getName(second)).toBeNull();

      await patch(second, { name: 'Второй' }).expect(200);
      expect(await getName(first)).toBe('Первый');
      expect(await getName(second)).toBe('Второй');
    });
  });
});
