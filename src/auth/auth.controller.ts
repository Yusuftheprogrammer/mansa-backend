import { Body, Controller, Get, HttpCode, Post, StandardSchemaValidationPipe } from '@nestjs/common';
import { CurrentUser, Public } from './decorators/auth.decorator.js';
import { AuthService } from './auth.service.js';
import { loginSchema, signupSchema } from './schemas/auth.schema.js';
import type { LoginDto, SignupDto } from './schemas/auth.schema.js';
import { Throttle } from '@nestjs/throttler';
import type { AuthUser } from './typs/auth.type.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';

@Controller('auth')
export class AuthController {

    constructor(private readonly auth: AuthService) { }

    @Public()
    @Throttle({ default: { limit: 5, ttl: 60_000 } })
    @Post('signup')
    signup(@Body(new ZodValidationPipe(signupSchema)) dto: SignupDto) {
        return this.auth.signup(dto);
    }

    @Public()
    @Throttle({ default: { limit: 10, ttl: 60_000 } })
    @HttpCode(200)
    @Post('login')
    login(@Body(new ZodValidationPipe(loginSchema)) dto: LoginDto) {
        return this.auth.login(dto);
    }

    @Get('me')
    me(@CurrentUser() user: AuthUser) {
        return user;
    }

}
