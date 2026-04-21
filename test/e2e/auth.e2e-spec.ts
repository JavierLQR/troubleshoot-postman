import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../src/app.module';

describe('AuthController (e2e)', () => {
  let app: INestApplication;
  let server: any;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.setGlobalPrefix('api');

    await app.init();
    server = app.getHttpServer();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/auth', () => {
    // 🟢 Happy Path
    it('should authenticate with valid credentials', async () => {
      const loginDto = {
        email: 'user@example.com',
        password: 'secure123',
      };

      const response = await request(server)
        .post('/api/auth')
        .send(loginDto)
        .expect(201);

      expect(response.text).toBeDefined();
    });

    // 🔴 Error 400 - Validación
    it('should return 400 for invalid email format', async () => {
      const invalidDto = {
        email: 'not-an-email',
        password: 'secure123',
      };

      const response = await request(server)
        .post('/api/auth')
        .send(invalidDto)
        .expect(400);

      expect(response.body.message).toContain('email must be an email');
    });

    it('should return 400 for password too short', async () => {
      const invalidDto = {
        email: 'user@example.com',
        password: '123',
      };

      const response = await request(server)
        .post('/api/auth')
        .send(invalidDto)
        .expect(400);

      expect(response.body.message).toContain(
        'password must be longer than or equal to 6 characters',
      );
    });

    it('should return 400 for missing fields', async () => {
      const response = await request(server)
        .post('/api/auth')
        .send({})
        .expect(400);

      expect(response.body.message).toEqual(
        expect.arrayContaining([
          expect.stringContaining('email'),
          expect.stringContaining('password'),
        ]),
      );
    });
  });

  describe('GET /api/auth', () => {
    it('should list all auth records', async () => {
      const response = await request(server).get('/api/auth').expect(200);

      expect(response.text).toBeDefined();
    });
  });

  describe('GET /api/auth/:id', () => {
    it('should return auth record by id', async () => {
      const response = await request(server).get('/api/auth/1').expect(200);

      expect(response.text).toContain('1');
    });
  });

  describe('PATCH /api/auth/:id', () => {
    it('should update auth record partially', async () => {
      const updateDto = { email: 'updated@example.com' };

      const response = await request(server)
        .patch('/api/auth/1')
        .send(updateDto)
        .expect(200);

      expect(response.text).toBeDefined();
    });
  });

  describe('DELETE /api/auth/:id', () => {
    it('should delete auth record', async () => {
      const response = await request(server).delete('/api/auth/1').expect(200);

      expect(response.text).toBeDefined();
    });
  });
});
