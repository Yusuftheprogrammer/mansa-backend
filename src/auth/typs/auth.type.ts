import { UserRole } from "../../users/entities/users.entity.js";

export interface JwtPayload { sub: string; role: UserRole }
export interface AuthUser { id: string; role: UserRole }