import type { INestApplication } from '@nestjs/common';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './configure-app.js';
import { loadEnv } from './config/env.js';

// Sobe a aplicação real (sem chamar o Supabase) para testar rotas, pipes e guard
describe('HTTP', () => {
  let app: INestApplication;
  let base: string;

  beforeAll(async () => {
    process.env.SUPABASE_URL = 'https://example.supabase.co';
    process.env.SUPABASE_PUBLISHABLE_KEY = 'test';
    app = configureApp(await NestFactory.create(AppModule, { logger: false }), loadEnv());
    await app.listen(0);
    base = `http://localhost:${(app.getHttpServer().address() as AddressInfo).port}`;
  });

  afterAll(() => app.close());

  it('GET /health', async () => {
    const res = await fetch(`${base}/health`);
    expect(await res.json()).toEqual({ status: 'ok' });
  });

  it('serve o OpenAPI em /docs-json', async () => {
    const doc = await (await fetch(`${base}/docs-json`)).json();
    expect(Object.keys(doc.paths)).toContain('/v1/appointments');
  });

  it('valida a query de slots', async () => {
    const id = '6f1c1f4e-0000-4000-8000-000000000000';
    const res = await fetch(`${base}/v1/businesses/${id}/slots?service_id=x&date=amanha`);
    expect(res.status).toBe(400);
  });

  it('exige Bearer nas rotas de agendamento', async () => {
    const res = await fetch(`${base}/v1/appointments/me`);
    expect(res.status).toBe(401);
  });
});
