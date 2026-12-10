import { createParamDecorator, ExecutionContext, SetMetadata } from "@nestjs/common"
import { AuthUser } from "../typs/auth.type.js";
import { Request } from "express";
import { UserRole } from "../../users/entities/users.entity.js";


export const IS_PUBLIC = 'isPublic'
export const Public = () => SetMetadata(IS_PUBLIC, true);

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

export const CurrentUser = createParamDecorator(
    (_: unknown, ctx: ExecutionContext): AuthUser =>
        ctx.switchToHttp().getRequest<Request & { user: AuthUser }>().user
);