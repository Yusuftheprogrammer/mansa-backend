import { z } from "zod";
import { phone } from "../../common/phone.js";
import { UserRole } from "../entities/users.entity.js";


const base = z.object({
    phone,
    password: z.string().min(8).max(72),
    email: z.email({
        message: "EMAIL_REQUIRED"
    })
});

export const createUserSchema = z.discriminatedUnion('role', [
    base.extend({
        role: z.literal(UserRole.STUDENT),
        fullName: z.string().trim().min(2).max(100),
        gradeLevel: z.string().trim().max(50).optional(),
        parentPhone: phone.optional(),
    }),
    base.extend({
        role: z.literal(UserRole.TEACHER),
        fullName: z.string().trim().min(2).max(100),
        nickname: z.string().trim().min(2).max(100)
    }),
    base.extend({ role: z.literal(UserRole.ADMIN) }),
]);

export const updateUserSchema = z.object({
    phone: phone.optional(),
    password: z.string().min(8).max(72).optional(),
    email: z.email().optional(),
    role: z.enum(UserRole).optional(),
    fullName: z.string().trim().min(2).max(100).optional(),
    gradeLevel: z.string().trim().max(50).optional(),
    parentPhone: phone.optional(),
    isActive: z.boolean().optional()
});

export type UpdateUserDto = z.output<typeof updateUserSchema>;
export type CreateUserDto = z.output<typeof createUserSchema>;