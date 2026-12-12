import { z } from 'zod';

export const uuidParamSchema = z.object({
    id: z.uuid({
        message: 'errors.INVALID_UUID',
    }),
});

export type UuidParamDto = z.infer<typeof uuidParamSchema>;