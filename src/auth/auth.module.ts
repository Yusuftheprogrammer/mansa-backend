import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { Env } from '../config/env.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/users.entity.js';
import { StudentProfile } from '../users/entities/student-profile.entity.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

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
    providers: [AuthService]
})
export class AuthModule {}
