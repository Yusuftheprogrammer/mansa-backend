import { z } from 'zod';
import { UserRole } from '../entities/users.entity.js';

export const listUsersSchema = z.object({

    // This is my sweet pagination
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),

    // And this is my favorite ugh... filters...?
    search: z.string().trim().min(1).max(100).optional(),
    role: z.enum(UserRole).optional(),
    isActive: z.enum(['true', 'false']).transform((v) => v === 'true').optional(),

    // Finally, I hate this thing 
    sortBy: z.enum(['createdAt', 'phone']).default('createdAt'),
    order: z.enum(['asc', 'desc']).default('desc'),


});

export type ListUsersDto = z.output<typeof listUsersSchema>;