import { createParamDecorator, ExecutionContext, SetMetadata } from "@nestjs/common"
import { AuthUser } from "../typs/auth.type.js";
import { Request } from "express";


export const IS_PUBLIC = 'isPublic'
export const Public = () => SetMetadata(IS_PUBLIC, true);

export const CurrentUser = createParamDecorator(
    (_: unknown, ctx: ExecutionContext): AuthUser =>
        ctx.switchToHttp().getRequest<Request & { user: AuthUser }>().user
);