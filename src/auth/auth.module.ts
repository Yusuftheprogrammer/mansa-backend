import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { Env } from '../config/env.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/users.entity.js';
import { StudentProfile } from '../users/entities/student-profile.entity.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { RolesGuard } from './guards/roles-auth.guard.js';
import { AllExceptionsFilter } from '../common/filters/http-exception.filter.js';

@Module({
    imports: [
        TypeOrmModule.forFeature([User, StudentProfile]),
        JwtModule.registerAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService<Env, true>) => ({
                secret: config.get('JWT_SECRET', { infer: true }),
                signOptions: { expiresIn: config.get('JWT_EXPIRES_IN_SECONDS', { infer: true }) },
            })
        }),

    ],
    controllers: [AuthController],
    providers: [AuthService,
        { provide: APP_GUARD, useClass: JwtAuthGuard },  // 1st: who are you?
        { provide: APP_GUARD, useClass: RolesGuard },    // 2nd: are you allowed?
        { provide: APP_FILTER, useClass: AllExceptionsFilter },
    ]
})
export class AuthModule { }
