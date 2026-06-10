import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { join } from 'path';
import * as express from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });

  app.useGlobalPipes(new ValidationPipe({ transform: true }));
  app.use('/public', express.static(join(__dirname, '..', 'public')));

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`[Port System] Backend server running on http://localhost:${port}`);
  console.log(`[Port System] WebSocket available on ws://localhost:${port}`);
}

bootstrap();
