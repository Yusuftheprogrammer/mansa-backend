import { Logger, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { BullModule } from '@nestjs/bullmq';
import { CacheModule } from '@nestjs/cache-manager';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { createKeyv } from '@keyv/redis';
import {
  AcceptLanguageResolver,
  HeaderResolver,
  I18nModule,
  QueryResolver,
} from 'nestjs-i18n';
import { LoggerModule } from 'nestjs-pino';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { envSchema, type Env } from './config/env.js';
import { HealthModule } from './health/health.module.js';
import { UsersModule } from './users/users.module.js';
import { CoursesModule } from './courses/courses.module.js';
import { EnrollmentsModule } from './enrollments/enrollments.module.js';
import { MediaModule } from './media/media.module.js';
import { LessonsModule } from './lessons/lessons.module.js';
import { AssessmentsModule } from './assessments/assessments.module.js';
import { ProgressModule } from './progress/progress.module.js';
import { AuthModule } from './auth/auth.module.js';
import { GradesModule } from './grades/grades.module.js';

const redisCacheLogger = new Logger('RedisCache');

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validationSchema: envSchema,
    }),

    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => {
        const isProd = config.get('NODE_ENV', { infer: true }) === 'production';

        return {
          pinoHttp: {
            level: config.get('LOG_LEVEL', { infer: true }),

            // Pretty output in dev, plain JSON in production
            transport: isProd
              ? undefined
              : {
                target: 'pino-pretty',
                options: {
                  singleLine: true,
                  colorize: true,
                  translateTime: 'SYS:HH:MM:ss',
                  ignore: 'pid,hostname,req.headers,res.headers',
                },
              },

            redact: {
              paths: [
                'req.headers.authorization',
                'req.headers.cookie',
                'res.headers["set-cookie"]',
              ],
              censor: '[REDACTED]',
            },
            autoLogging: {
              ignore: (request) =>
                request.url === '/health' || request.url === '/ready',
            },
            genReqId: (request, response) => {
              const header = request.headers['x-request-id'];
              const requestId =
                (Array.isArray(header) ? header[0] : header) ?? randomUUID();
              response.setHeader('x-request-id', requestId);
              return requestId;
            },
          },
        };
      },
    }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        type: 'postgres',
        url: config.get('DATABASE_URL', { infer: true }),
        ssl: config.get('DATABASE_SSL', { infer: true })
          ? { rejectUnauthorized: false }
          : false,
        autoLoadEntities: true,
        synchronize: config.get('NODE_ENV') === "development" ? true : false,
      }),
    }),

    CacheModule.registerAsync({
      isGlobal: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => {
        const redisStore = createKeyv(config.get('REDIS_URL', { infer: true }));
        redisStore.on('error', (error: Error) =>
          redisCacheLogger.error('Redis cache error', error.stack),
        );

        return {
          stores: [redisStore],
          ttl: config.get('CACHE_TTL_MS', { infer: true }),
        };
      },
    }),

    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        connection: { url: config.get('REDIS_URL', { infer: true }) },
        defaultJobOptions: {
          attempts: 3,
          backoff: { type: 'exponential', delay: 1000 },
          removeOnComplete: { count: 1000 },
          removeOnFail: { count: 5000 },
        },
      }),
    }),

    I18nModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        fallbackLanguage: config.get('I18N_FALLBACK', { infer: true }),
        loaderOptions: {
          path: join(import.meta.dirname, 'i18n'),
          watch: config.get('NODE_ENV', { infer: true }) === 'development',
        },
      }),
      resolvers: [
        { use: QueryResolver, options: ['lang'] },
        new HeaderResolver(['x-lang']),            
        AcceptLanguageResolver,
      ],
    }),

    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        throttlers: [
          {
            ttl: config.get('THROTTLE_TTL_MS', { infer: true }),
            limit: config.get('THROTTLE_LIMIT', { infer: true }),
          },
        ],
      }),
    }),

    HealthModule,

    UsersModule,

    CoursesModule,

    EnrollmentsModule,

    MediaModule,

    LessonsModule,

    AssessmentsModule,

    ProgressModule,

    AuthModule,

    GradesModule,
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule { }
