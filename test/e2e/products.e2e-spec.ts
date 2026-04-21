import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../src/app.module';

describe('ProductsController (e2e)', () => {
  let app: INestApplication;
  let server: any;

  const validProductDto = {
    name: 'Test Product',
    description: 'A test product description',
    price: 99.99,
    stock: 100,
    sku: `SKU-${Date.now()}`,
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

  describe('POST /api/products', () => {
    // 🟢 Happy Path
    it('should create a new product with valid data', async () => {
      const response = await request(server)
        .post('/api/products')
        .send(validProductDto)
        .expect(201);

      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('name', validProductDto.name);
    });

    // 🔴 Error 400 - Validaciones
    it('should return 400 for negative price', async () => {
      const response = await request(server)
        .post('/api/products')
        .send({ ...validProductDto, price: -10 })
        .expect(400);

      expect(response.body.message).toContain('price must not be less than 0');
    });

    it('should return 400 for negative stock', async () => {
      const response = await request(server)
        .post('/api/products')
        .send({ ...validProductDto, stock: -5 })
        .expect(400);

      expect(response.body.message).toContain('stock must not be less than 0');
    });

    it('should return 400 for missing required fields', async () => {
      const response = await request(server)
        .post('/api/products')
        .send({})
        .expect(400);

      expect(response.body.message).toEqual(
        expect.arrayContaining([
          expect.stringContaining('name'),
          expect.stringContaining('price'),
          expect.stringContaining('stock'),
          expect.stringContaining('sku'),
        ]),
      );
    });

    it('should return 400 for empty name', async () => {
      const response = await request(server)
        .post('/api/products')
        .send({ ...validProductDto, name: '' })
        .expect(400);

      expect(response.body.message).toContain('name should not be empty');
    });
  });

  describe('GET /api/products', () => {
    it('should return all products', async () => {
      const response = await request(server).get('/api/products').expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });
  });

  describe('GET /api/products/:id', () => {
    it('should return product by id', async () => {
      const response = await request(server).get('/api/products/1').expect(200);

      expect(response.body).toHaveProperty('id', 1);
      expect(response.body).toHaveProperty('name');
      expect(response.body).toHaveProperty('price');
    });
  });

  describe('PATCH /api/products/:id', () => {
    it('should update product partially', async () => {
      const updateDto = { price: 79.99 };

      const response = await request(server)
        .patch('/api/products/1')
        .send(updateDto)
        .expect(200);

      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('price', 79.99);
    });

    it('should update product with multiple fields', async () => {
      const updateDto = {
        name: 'Updated Product',
        stock: 50,
      };

      const response = await request(server)
        .patch('/api/products/1')
        .send(updateDto)
        .expect(200);

      expect(response.body).toHaveProperty('name', 'Updated Product');
      expect(response.body).toHaveProperty('stock', 50);
    });
  });

  describe('DELETE /api/products/:id', () => {
    it('should delete product', async () => {
      const response = await request(server)
        .delete('/api/products/1')
        .expect(200);

      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('id', 1);
    });
  });
});
