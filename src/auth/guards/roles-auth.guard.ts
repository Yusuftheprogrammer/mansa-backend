import { CanActivate, ExecutionContext, ForbiddenException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { Observable } from "rxjs";
import { UserRole } from "../../users/entities/users.entity.js";
import { ROLES_KEY } from "../decorators/auth.decorator.js";
import { Request } from "express";
import { AuthUser } from "../typs/auth.type.js";



export class RolesGuard implements CanActivate {
    constructor (private readonly reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean {
        const roles = this.reflector.getAllAndOverride<UserRole[] | undefined>(ROLES_KEY, [
            context.getHandler(),
            context.getClass()
        ]);
        if (!roles?.length) return true;
        const user = context.switchToHttp().getRequest<Request & { user: AuthUser }>().user;
        if (!user || !roles.includes(user.role)) throw new ForbiddenException();
        return true;
    }   

}