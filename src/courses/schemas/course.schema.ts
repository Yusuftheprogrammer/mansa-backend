import { z } from "zod";

const title = z.string().trim().min(3).max(150);
const description = z.string().trim().max(5000)
const price = z.int().min(0).max(10_000_000);


export const createCourseSchema = z.object({
    title,
    description: description.optional(),
    pricePiasters: price.default(0),
});

export const updateCourseSchema = z
    .object({
        title: title.optional(),
        description: description.optional(),
        pricePiasters: price.optional(),
        isPublished: z.boolean().optional(),
    })
    .refine((v) => Object.keys(v).length > 0, { message: 'validation.NOTHING_TO_UPDATE' });

export const listCoursesSchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
    search: z.string().trim().min(1).max(100).optional(),
    teacherId: z.uuid().optional(),
    minPrice: z.coerce.number().int().min(0).optional(),
    maxPrice: z.coerce.number().int().min(0).optional(),
    isFree: z.enum(['true', 'false']).transform((v) => v === 'true').optional(),
    sortBy: z.enum(['createdAt', 'pricePiasters', 'title']).default('createdAt'),
    order: z.enum(['asc', 'desc']).default('desc'),
});

export type CreateCourseDto = z.output<typeof createCourseSchema>;
export type UpdateCourseDto = z.output<typeof updateCourseSchema>;
export type ListCoursesDto = z.output<typeof listCoursesSchema>;