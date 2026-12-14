import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { Env } from './config/env.js';

/** Prefixo, CORS, validação e Swagger (usado pelo main.ts e pelos testes). */
export function configureApp(app: INestApplication, env: Env): INestApplication {
  app.setGlobalPrefix('v1', { exclude: ['health'] });
  app.enableCors({ origin: env.CORS_ORIGINS.length ? env.CORS_ORIGINS : true });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }));

  const config = new DocumentBuilder()
    .setTitle('Agendei API')
    .setDescription('API REST do Agendei sobre o Supabase (o RLS vale para o token enviado)')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('docs', app, () => SwaggerModule.createDocument(app, config));

  return app;
}
