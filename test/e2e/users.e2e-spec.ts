import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../src/app.module';

describe('UsersController (e2e)', () => {
  let app: INestApplication;
  let server: any;

  const validUserDto = {
    firstName: 'John',
    lastName: 'Doe',
    email: `john.doe.${Date.now()}@example.com`,
    password: 'securePassword123',
  };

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

  describe('POST /api/users', () => {
    // 🟢 Happy Path
    it('should create a new user with valid data', async () => {
      const response = await request(server)
        .post('/api/users')
        .send(validUserDto)
        .expect(201);

      expect(response.text).toBeDefined();
    });

    // 🔴 Error 400 - Validaciones de DTO
    it('should return 400 for invalid email', async () => {
      const response = await request(server)
        .post('/api/users')
        .send({ ...validUserDto, email: 'invalid-email' })
        .expect(400);

      expect(response.body.message).toContain('email must be an email');
    });

    it('should return 400 for password too short', async () => {
      const response = await request(server)
        .post('/api/users')
        .send({ ...validUserDto, password: '123' })
        .expect(400);

      expect(response.body.message).toContain(
        'password must be longer than or equal to 6 characters',
      );
    });

    it('should return 400 for empty firstName', async () => {
      const response = await request(server)
        .post('/api/users')
        .send({ ...validUserDto, firstName: '' })
        .expect(400);

      expect(response.body.message).toContain('firstName should not be empty');
    });

    it('should return 400 for non-string firstName', async () => {
      const response = await request(server)
        .post('/api/users')
        .send({ ...validUserDto, firstName: 123 })
        .expect(400);

      expect(response.body.message).toContain('firstName must be a string');
    });
  });

  describe('GET /api/users', () => {
    it('should return all users', async () => {
      const response = await request(server).get('/api/users').expect(200);

      expect(response.text).toBeDefined();
    });
  });

  describe('GET /api/users/:id', () => {
    it('should return user by id', async () => {
      const response = await request(server).get('/api/users/1').expect(200);

      expect(response.text).toContain('1');
    });

    // 🔴 Error - ID inválido (comportamiento actual)
    it('should handle non-numeric id gracefully', async () => {
      const response = await request(server).get('/api/users/abc').expect(200);

      // ⚠️ Esto debería retornar 400 con validación de ParseIntPipe
      expect(response.text).toContain('NaN');
    });
  });

  describe('PATCH /api/users/:id', () => {
    it('should update user partially', async () => {
      const updateDto = { firstName: 'Jane' };

      const response = await request(server)
        .patch('/api/users/1')
        .send(updateDto)
        .expect(200);

      expect(response.text).toBeDefined();
    });

    // 🔴 Mass assignment test (vulnerabilidad actual)
    it('should allow updating password through update endpoint (SECURITY ISSUE)', async () => {
      // Este test demuestra el problema de seguridad actual
      const maliciousUpdate = { password: 'hacked123' };

      // ⚠️ Con la implementación actual, esto funciona (problema)
      // Con el fix de OmitType, esto debería retornar 400
      const response = await request(server)
        .patch('/api/users/1')
        .send(maliciousUpdate)
        .expect(200);

      expect(response.text).toBeDefined();
    });
  });

  describe('DELETE /api/users/:id', () => {
    it('should delete user', async () => {
      const response = await request(server).delete('/api/users/1').expect(200);

      expect(response.text).toBeDefined();
    });
  });
});
