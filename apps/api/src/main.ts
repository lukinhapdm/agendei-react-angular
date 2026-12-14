import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { loadEnv } from './config/env.js';
import { configureApp } from './configure-app.js';

// Entrada do servidor; a Vercel detecta o NestJS por este arquivo
const env = loadEnv();
const app = configureApp(await NestFactory.create(AppModule), env);
await app.listen(env.PORT);
