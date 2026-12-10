import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { JwtService } from "@nestjs/jwt";
import { Observable } from "rxjs";
import { IS_PUBLIC } from "../decorators/auth.decorator.js";
import { Request } from "express";
import { AuthUser, JwtPayload } from "../typs/auth.type.js";

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor (private readonly jwt: JwtService, private readonly reflector: Reflector) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const isPublic = this.reflector.getAllAndOverride(IS_PUBLIC, [
            context.getHandler(),
            context.getClass()
        ]);

        if (isPublic) return true;

        const req = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
        const [type, token] = req.headers.authorization?.split(' ') ?? [];
        if (type !== 'Bearer' || !token) throw new UnauthorizedException();

        try {
            const payload = await this.jwt.verifyAsync<JwtPayload>(token);
            req.user = { id: payload.sub, role: payload.role }
        } catch {
            throw new UnauthorizedException();
        }

        return true;
    }

}