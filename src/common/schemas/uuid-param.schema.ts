import { z } from 'zod';

export const uuidParamSchema = z.object({
    id: z.uuid({
        message: 'INVALID_UUID',
    }),
});

export type UuidParamDto = z.infer<typeof uuidParamSchema>;