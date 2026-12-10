import { StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module.js';
import type { Env } from './config/env.js';

const app = await NestFactory.create<NestExpressApplication>(AppModule, {
  bufferLogs: true,
});
app.useLogger(app.get(Logger));

const config = app.get(ConfigService<Env, true>);

app.set('trust proxy', 1);
app.use(helmet());
app.useGlobalPipes(new StandardSchemaValidationPipe());

const corsOrigins = (config.get('CORS_ORIGINS', { infer: true }) ?? '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

if (corsOrigins.length > 0) {
  app.enableCors({ origin: corsOrigins, credentials: true });
}

const swaggerConfig = new DocumentBuilder()
  .setTitle('Mansa API')
  .setDescription('Mansa backend API')
  .setVersion('1.0')
  .build();
SwaggerModule.setup('docs', app, () =>
  SwaggerModule.createDocument(app, swaggerConfig),
);

app.enableShutdownHooks();

const server = app.getHttpServer();
server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;

await app.listen(config.get('PORT', { infer: true }), '0.0.0.0');
