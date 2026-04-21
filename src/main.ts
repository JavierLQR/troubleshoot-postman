import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { log } from 'node:console';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .setTitle('API Documentation')
    .setDescription(
      'API RESTful para gestión de autenticación, usuarios, planes, productos y suscripciones',
    )
    .setVersion('1.0.0')
    .setContact(
      'API Support',
      'https://support.example.com',
      'support@example.com',
    )
    .setLicense('MIT', 'https://opensource.org/licenses/MIT')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .addTag('Auth', 'Operaciones de autenticación y autorización')
    .addTag('Users', 'Gestión de usuarios del sistema')
    .addTag('Plans', 'Gestión de planes y suscripciones')
    .addTag('Products', 'Gestión de productos del catálogo')
    .addTag('Subscriptions', 'Gestión de suscripciones de usuarios')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);
  app.setGlobalPrefix('api');

  // Aplicar interceptor de transformación global para respuestas estandarizadas
  app.useGlobalInterceptors(new TransformInterceptor());

  await app.listen(4000);
  log({
    url: 'http://localhost:4000',
    document: 'http://localhost:4000/api',
  });
}
bootstrap();
