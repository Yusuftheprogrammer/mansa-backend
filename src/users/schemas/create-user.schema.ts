import { z } from "zod";
import { phone } from "../../common/phone.js";
import { UserRole } from "../entities/users.entity.js";


const base = z.object({
    phone,
    password: z.string().min(8).max(72),
    email: z.email({
        message: "validation.EMAIL_REQUIRED"
    }).trim().toLowerCase()
});

const email = z
    .string()
    .trim()
    .toLowerCase() 
    .pipe(z.email({ error: 'validation.INVALID_EMAIL' }));



export const createUserSchema = z.discriminatedUnion('role', [
    base.extend({
        role: z.literal(UserRole.STUDENT),
        fullName: z.string().trim().min(2).max(100),
        gradeLevel: z.string().trim().max(50),
        parentPhone: phone.optional(),
    }),
    base.extend({
        role: z.literal(UserRole.TEACHER),
        fullName: z.string().trim().min(2).max(100),
        nickname: z.string().trim().min(2).max(100).optional()
    }),
    base.extend({ role: z.literal(UserRole.ADMIN) }),
]);

export const updateUserSchema = z
    .object({
        // account
        phone: phone.optional(),
        password: z.string().min(8).max(72).optional(),
        email: email.optional(),
        isActive: z.boolean().optional(),
        fullName: z.string().trim().min(2).max(100).optional(),
        gradeLevel: z.string().trim().max(50).optional(),
        parentPhone: phone.optional(),
        nickname: z.string().trim().max(50).nullable().optional(), // null clears it
    })
    .strict() // unknown keys such as "role" are rejected, not silently ignored
    .refine((v) => Object.keys(v).length > 0, { message: 'validation.NOTHING_TO_UPDATE' });



export type UpdateUserDto = z.output<typeof updateUserSchema>;
export type CreateUserDto = z.output<typeof createUserSchema>;