import { z } from 'zod';

export const uuidParamSchema = z.object({
    id: z.uuid({
        message: 'validation.INVALID_UUID',
    }),
});

export type UuidParamDto = z.infer<typeof uuidParamSchema>;